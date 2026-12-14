using System.Buffers.Binary;
using System.IO.Compression;
using System.Security.Cryptography;
using System.Text;

namespace OpenWaPersonal;

internal static class PersonalBackup
{
    private static readonly byte[] Magic = Encoding.ASCII.GetBytes("OWABK001");
    private const int KdfIterations = 600_000;
    private const int ChunkSize = 1024 * 1024;
    private const long MaxExpandedBytes = 20L * 1024 * 1024 * 1024;
    private const int MaxEntries = 100_000;

    internal static void CreateEncrypted(string sourceDirectory, string destination, string password)
    {
        EnsureNoReparsePoints(sourceDirectory);
        var temporaryZip = Path.Combine(Program.StateRoot, ".backup-" + Guid.NewGuid().ToString("N") + ".zip");
        try
        {
            ZipFile.CreateFromDirectory(sourceDirectory, temporaryZip, CompressionLevel.Fastest, includeBaseDirectory: false);
            EncryptFile(temporaryZip, destination, password);
        }
        finally
        {
            if (File.Exists(temporaryZip)) File.Delete(temporaryZip);
        }
    }

    internal static void RestoreEncrypted(string backupPath, string targetDirectory, string password)
    {
        var temporaryZip = Path.Combine(Program.StateRoot, ".restore-" + Guid.NewGuid().ToString("N") + ".zip");
        try
        {
            DecryptFile(backupPath, temporaryZip, password);
            ValidateAndExtract(temporaryZip, targetDirectory);
        }
        finally
        {
            if (File.Exists(temporaryZip)) File.Delete(temporaryZip);
        }
    }

    private static void EncryptFile(string inputPath, string outputPath, string password)
    {
        var salt = RandomNumberGenerator.GetBytes(16);
        var noncePrefix = RandomNumberGenerator.GetBytes(8);
        var key = Rfc2898DeriveBytes.Pbkdf2(password, salt, KdfIterations, HashAlgorithmName.SHA256, 32);
        var plain = new byte[ChunkSize];
        var cipher = new byte[ChunkSize];
        var tag = new byte[16];
        var nonce = new byte[12];
        var aad = new byte[8];
        var length = new byte[4];
        try
        {
            using var input = File.OpenRead(inputPath);
            using var output = new FileStream(outputPath, FileMode.CreateNew, FileAccess.Write, FileShare.None);
            output.Write(Magic);
            output.Write(salt);
            Span<byte> iterations = stackalloc byte[4];
            BinaryPrimitives.WriteInt32BigEndian(iterations, KdfIterations);
            output.Write(iterations);
            output.Write(noncePrefix);
            using var aes = new AesGcm(key, tag.Length);
            uint sequence = 0;
            while (true)
            {
                var count = ReadChunk(input, plain);
                if (count == 0) break;
                if (sequence == uint.MaxValue) throw new InvalidDataException("O backup ultrapassou o limite seguro de blocos.");
                noncePrefix.CopyTo(nonce, 0);
                BinaryPrimitives.WriteUInt32BigEndian(nonce.AsSpan(8), sequence);
                BinaryPrimitives.WriteUInt32BigEndian(aad.AsSpan(0, 4), sequence);
                BinaryPrimitives.WriteInt32BigEndian(aad.AsSpan(4, 4), count);
                aes.Encrypt(nonce, plain.AsSpan(0, count), cipher.AsSpan(0, count), tag, aad);
                BinaryPrimitives.WriteInt32BigEndian(length, count);
                output.Write(length);
                output.Write(cipher, 0, count);
                output.Write(tag);
                sequence++;
            }
            Span<byte> end = stackalloc byte[4];
            BinaryPrimitives.WriteInt32BigEndian(end, 0);
            output.Write(end);
            output.Flush(true);
        }
        finally
        {
            CryptographicOperations.ZeroMemory(key);
            CryptographicOperations.ZeroMemory(plain);
            CryptographicOperations.ZeroMemory(cipher);
            CryptographicOperations.ZeroMemory(tag);
        }
    }

    private static void DecryptFile(string inputPath, string outputPath, string password)
    {
        var key = Array.Empty<byte>();
        var plain = new byte[ChunkSize];
        try
        {
            using var input = File.OpenRead(inputPath);
            using var output = new FileStream(outputPath, FileMode.CreateNew, FileAccess.Write, FileShare.None);
            var magic = ReadExact(input, Magic.Length);
            if (!CryptographicOperations.FixedTimeEquals(magic, Magic)) throw new InvalidDataException("Formato de backup desconhecido.");
            var salt = ReadExact(input, 16);
            var iterations = BinaryPrimitives.ReadInt32BigEndian(ReadExact(input, 4));
            if (iterations != KdfIterations) throw new InvalidDataException("Parâmetros de criptografia do backup não reconhecidos.");
            var noncePrefix = ReadExact(input, 8);
            key = Rfc2898DeriveBytes.Pbkdf2(password, salt, iterations, HashAlgorithmName.SHA256, 32);
            using var aes = new AesGcm(key, 16);
            var cipher = new byte[ChunkSize];
            var tag = new byte[16];
            var nonce = new byte[12];
            var aad = new byte[8];
            uint sequence = 0;
            long total = 0;
            while (true)
            {
                var count = BinaryPrimitives.ReadInt32BigEndian(ReadExact(input, 4));
                if (count == 0) break;
                if (count < 0 || count > ChunkSize || sequence == uint.MaxValue)
                    throw new InvalidDataException("O backup contém um bloco inválido.");
                total += count;
                if (total > MaxExpandedBytes) throw new InvalidDataException("O backup excede o limite de 20 GiB.");
                ReadExact(input, cipher.AsSpan(0, count));
                ReadExact(input, tag);
                noncePrefix.CopyTo(nonce, 0);
                BinaryPrimitives.WriteUInt32BigEndian(nonce.AsSpan(8), sequence);
                BinaryPrimitives.WriteUInt32BigEndian(aad.AsSpan(0, 4), sequence);
                BinaryPrimitives.WriteInt32BigEndian(aad.AsSpan(4, 4), count);
                aes.Decrypt(nonce, cipher.AsSpan(0, count), tag, plain.AsSpan(0, count), aad);
                output.Write(plain, 0, count);
                CryptographicOperations.ZeroMemory(plain.AsSpan(0, count));
                sequence++;
            }
            if (sequence == 0 || input.ReadByte() != -1) throw new InvalidDataException("O backup está vazio ou contém dados após o fim.");
            output.Flush(true);
        }
        finally
        {
            if (key.Length > 0) CryptographicOperations.ZeroMemory(key);
            CryptographicOperations.ZeroMemory(plain);
        }
    }

    private static void ValidateAndExtract(string zipPath, string targetDirectory)
    {
        using (var archive = ZipFile.OpenRead(zipPath))
        {
            if (archive.Entries.Count == 0 || archive.Entries.Count > MaxEntries)
                throw new InvalidDataException("O backup não contém arquivos ou excede 100 mil entradas.");
            long total = 0;
            var names = new HashSet<string>(StringComparer.OrdinalIgnoreCase);
            var root = Path.GetFullPath(targetDirectory) + Path.DirectorySeparatorChar;
            foreach (var entry in archive.Entries)
            {
                var name = entry.FullName.Replace('\\', '/');
                var parts = name.TrimEnd('/').Split('/');
                var duplicateKey = name.TrimEnd('/');
                if (name.Length == 0 || Path.IsPathRooted(name) || name.Contains(':') ||
                    parts.Any(part => part is "" or "." or "..") || !names.Add(duplicateKey))
                    throw new InvalidDataException("O backup contém um caminho inválido ou duplicado.");
                var unixType = ((uint)entry.ExternalAttributes >> 16) & 0xF000;
                if (unixType == 0xA000) throw new InvalidDataException("O backup contém um link simbólico.");
                var output = Path.GetFullPath(Path.Combine(targetDirectory, name.Replace('/', Path.DirectorySeparatorChar)));
                if (!output.StartsWith(root, StringComparison.OrdinalIgnoreCase))
                    throw new InvalidDataException("Um caminho do backup escaparia da pasta de restauração.");
                total += entry.Length;
                if (total > MaxExpandedBytes) throw new InvalidDataException("O backup excede o limite de 20 GiB descompactados.");
            }
        }

        Directory.CreateDirectory(targetDirectory);
        ZipFile.ExtractToDirectory(zipPath, targetDirectory, overwriteFiles: false);
        foreach (var required in new[] { "openwa.sqlite", "main.sqlite", ".api-key" })
            if (!File.Exists(Path.Combine(targetDirectory, required)))
                throw new InvalidDataException("O backup não contém o banco ou a chave inicial necessária.");
    }

    private static void EnsureNoReparsePoints(string directory)
    {
        if (!Directory.Exists(directory)) throw new DirectoryNotFoundException("A pasta de dados do OpenWA não existe.");
        if ((File.GetAttributes(directory) & FileAttributes.ReparsePoint) != 0)
            throw new InvalidDataException("A pasta de dados é um link simbólico ou ponto de junção; o backup foi recusado.");
        foreach (var entry in Directory.EnumerateFileSystemEntries(directory))
        {
            var attributes = File.GetAttributes(entry);
            if ((attributes & FileAttributes.ReparsePoint) != 0)
                throw new InvalidDataException("O armazenamento contém um link simbólico ou ponto de junção; o backup foi recusado.");
            if ((attributes & FileAttributes.Directory) != 0) EnsureNoReparsePoints(entry);
        }
    }

    private static int ReadChunk(Stream input, byte[] buffer)
    {
        var count = 0;
        while (count < buffer.Length)
        {
            var read = input.Read(buffer, count, buffer.Length - count);
            if (read == 0) break;
            count += read;
        }
        return count;
    }

    private static byte[] ReadExact(Stream input, int count)
    {
        var result = new byte[count];
        ReadExact(input, result);
        return result;
    }

    private static void ReadExact(Stream input, Span<byte> destination)
    {
        var offset = 0;
        while (offset < destination.Length)
        {
            var read = input.Read(destination[offset..]);
            if (read == 0) throw new EndOfStreamException("O arquivo de backup terminou antes do esperado.");
            offset += read;
        }
    }

    internal static void RunSelfTest(string directory)
    {
        Directory.CreateDirectory(directory);
        Directory.CreateDirectory(Program.StateRoot);
        var source = Path.Combine(directory, "source");
        Directory.CreateDirectory(source);
        File.WriteAllText(Path.Combine(source, "synthetic.txt"), "OpenWA Personal backup fixture");
        var zip = Path.Combine(directory, "fixture.zip");
        var encrypted = Path.Combine(directory, "fixture.owabackup");
        var decoded = Path.Combine(directory, "decoded.zip");
        ZipFile.CreateFromDirectory(source, zip);
        EncryptFile(zip, encrypted, "synthetic test passphrase");
        DecryptFile(encrypted, decoded, "synthetic test passphrase");
        if (!File.ReadAllBytes(zip).SequenceEqual(File.ReadAllBytes(decoded))) throw new CryptographicException("Backup encryption self-test failed.");

        var dataFixture = Path.Combine(directory, "data-fixture");
        var restoredFixture = Path.Combine(directory, "restored-fixture");
        Directory.CreateDirectory(dataFixture);
        File.WriteAllBytes(Path.Combine(dataFixture, "openwa.sqlite"), new byte[] { 1, 2, 3 });
        File.WriteAllBytes(Path.Combine(dataFixture, "main.sqlite"), new byte[] { 4, 5, 6 });
        File.WriteAllText(Path.Combine(dataFixture, ".api-key"), "synthetic-api-key");
        File.WriteAllText(Path.Combine(dataFixture, "session-auth.json"), "synthetic-session");
        var fullBackup = Path.Combine(directory, "full.owabackup");
        CreateEncrypted(dataFixture, fullBackup, "synthetic test passphrase");
        RestoreEncrypted(fullBackup, restoredFixture, "synthetic test passphrase");
        if (File.ReadAllText(Path.Combine(restoredFixture, "session-auth.json")) != "synthetic-session")
            throw new CryptographicException("Backup restore self-test failed.");

        var rejectedWrongPassword = false;
        try { DecryptFile(encrypted, Path.Combine(directory, "wrong-password.zip"), "incorrect passphrase"); }
        catch (CryptographicException) { rejectedWrongPassword = true; }
        if (!rejectedWrongPassword) throw new CryptographicException("Wrong password was accepted.");
        var maliciousZip = Path.Combine(directory, "malicious.zip");
        using (var archive = ZipFile.Open(maliciousZip, ZipArchiveMode.Create))
            using (var writer = new StreamWriter(archive.CreateEntry("../escape.txt").Open())) writer.Write("synthetic");
        var traversalRefused = false;
        try { ValidateAndExtract(maliciousZip, Path.Combine(directory, "malicious-out")); }
        catch (InvalidDataException) { traversalRefused = true; }
        if (!traversalRefused) throw new InvalidDataException("Zip path traversal was accepted.");
        foreach (var file in Directory.GetFiles(directory)) File.Delete(file);
        foreach (var folder in Directory.GetDirectories(directory)) Directory.Delete(folder, true);
    }
}

internal static class BackupPasswordDialog
{
    internal static string? Ask(IWin32Window? owner, string title)
    {
        var confirmTwice = title.StartsWith("Criar", StringComparison.Ordinal);
        using var form = new Form
        {
            Text = title,
            Width = 430,
            Height = 205,
            FormBorderStyle = FormBorderStyle.FixedDialog,
            StartPosition = FormStartPosition.CenterParent,
            MaximizeBox = false,
            MinimizeBox = false,
        };
        var label = new Label { Left = 16, Top = 18, Width = 380, Text = "Senha do backup (mínimo de 12 caracteres):" };
        var first = new TextBox { Left = 16, Top = 48, Width = 380, UseSystemPasswordChar = true };
        var second = new TextBox { Left = 16, Top = 80, Width = 380, UseSystemPasswordChar = true };
        var confirm = new Button { Left = 230, Top = 118, Width = 78, Text = "Continuar", DialogResult = DialogResult.OK };
        var cancel = new Button { Left = 318, Top = 118, Width = 78, Text = "Cancelar", DialogResult = DialogResult.Cancel };
        form.Controls.AddRange([label, first, second, confirm, cancel]);
        form.AcceptButton = confirm;
        form.CancelButton = cancel;
        second.Visible = confirmTwice;
        if (!confirmTwice) label.Text = "Digite a senha usada para proteger este backup:";
        while (form.ShowDialog(owner) == DialogResult.OK)
        {
            if (first.Text.Length < 12)
            {
                MessageBox.Show(owner, "Use uma senha com pelo menos 12 caracteres.", "OpenWA Personal", MessageBoxButtons.OK, MessageBoxIcon.Warning);
                continue;
            }
            if (confirmTwice && !StringComparer.Ordinal.Equals(first.Text, second.Text))
            {
                MessageBox.Show(owner, "As duas senhas não são iguais.", "OpenWA Personal", MessageBoxButtons.OK, MessageBoxIcon.Warning);
                continue;
            }
            return first.Text;
        }
        return null;
    }
}
