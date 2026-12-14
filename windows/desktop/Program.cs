using System.Diagnostics;
using System.IO.Pipes;
using System.Security.Cryptography;
using System.ServiceProcess;
using System.Text;
using System.Windows.Forms;

namespace OpenWaPersonal;

internal static class Program
{
    internal const string ServiceName = "OpenWAPersonalService";
    internal const string DisplayName = "OpenWA Personal";
    internal const int Port = 2785;
    internal static string InstallRoot => AppContext.BaseDirectory.TrimEnd(Path.DirectorySeparatorChar);
    internal static string StateRoot => Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.CommonApplicationData), "OpenWA Personal");
    internal static string DataRoot => Path.Combine(StateRoot, "data");

    [STAThread]
    private static void Main(string[] args)
    {
        if (args.Contains("--service", StringComparer.OrdinalIgnoreCase))
        {
            ServiceBase.Run(new OpenWaService());
            return;
        }

        ApplicationConfiguration.Initialize();
        using var tray = new OpenWaTray();
        Application.Run();
    }
}

internal sealed class OpenWaService : ServiceBase
{
    private readonly CancellationTokenSource stopToken = new();
    private readonly string pipeId = Convert.ToHexString(RandomNumberGenerator.GetBytes(24)).ToLowerInvariant();
    private readonly string pipeSecret = Convert.ToBase64String(RandomNumberGenerator.GetBytes(32));
    private Process? child;
    private Task? monitor;

    public OpenWaService()
    {
        ServiceName = Program.ServiceName;
        CanStop = true;
        CanShutdown = true;
        AutoLog = true;
    }

    protected override void OnStart(string[] args)
    {
        Directory.CreateDirectory(Program.DataRoot);
        Directory.CreateDirectory(Path.Combine(Program.DataRoot, "logs"));
        monitor = Task.Run(() => MonitorNodeAsync(stopToken.Token));
    }

    protected override void OnStop()
    {
        stopToken.Cancel();
        try
        {
            if (child is { HasExited: false })
            {
                using var pipe = new NamedPipeClientStream(".", "OpenWA-" + pipeId, PipeDirection.Out);
                pipe.Connect(3000);
                using var writer = new StreamWriter(pipe, new UTF8Encoding(false), 1024, leaveOpen: true);
                writer.WriteLine(pipeSecret + "|shutdown");
                writer.Flush();
                child.WaitForExit(15000);
            }
        }
        catch (Exception error)
        {
            WriteLog("Graceful shutdown request failed: " + error.Message);
        }

        if (child is { HasExited: false })
        {
            try { child.Kill(entireProcessTree: true); child.WaitForExit(5000); }
            catch (Exception error) { WriteLog("Process stop failed: " + error.Message); }
        }
        try { monitor?.Wait(TimeSpan.FromSeconds(1)); } catch { }
        child?.Dispose();
        child = null;
        base.OnStop();
    }

    protected override void OnShutdown() => OnStop();

    private async Task MonitorNodeAsync(CancellationToken cancellationToken)
    {
        var nodePath = Path.Combine(Program.InstallRoot, "runtime", "node.exe");
        var appPath = Path.Combine(Program.InstallRoot, "dist", "main.js");
        if (!File.Exists(nodePath) || !File.Exists(appPath))
        {
            WriteLog("Runtime files are missing from the installation directory.");
            return;
        }

        while (!cancellationToken.IsCancellationRequested)
        {
            try
            {
                var start = new ProcessStartInfo(nodePath, '"' + appPath + '"')
                {
                    WorkingDirectory = Program.StateRoot,
                    UseShellExecute = false,
                    CreateNoWindow = true,
                    RedirectStandardOutput = true,
                    RedirectStandardError = true,
                };
                SetEnvironment(start, "NODE_ENV", "production");
                SetEnvironment(start, "PORT", Program.Port.ToString());
                SetEnvironment(start, "BIND_HOST", "127.0.0.1");
                SetEnvironment(start, "ENABLE_SWAGGER", "true");
                SetEnvironment(start, "DATABASE_TYPE", "sqlite");
                SetEnvironment(start, "DATABASE_NAME", @".\data\openwa.sqlite");
                SetEnvironment(start, "MAIN_DATABASE_NAME", @".\data\main.sqlite");
                SetEnvironment(start, "SESSION_DATA_PATH", @".\data\sessions");
                SetEnvironment(start, "BAILEYS_AUTH_DIR", @".\data\baileys");
                SetEnvironment(start, "STORAGE_LOCAL_PATH", @".\data\media");
                SetEnvironment(start, "BOOTSTRAP_KEY_FILE", @".\data\.api-key");
                SetEnvironment(start, "PUPPETEER_EXECUTABLE_PATH", Path.Combine(Program.InstallRoot, "browser", "chrome.exe"));
                SetEnvironment(start, "OPENWA_WINDOWS_CONTROL_PIPE", @"\\.\pipe\OpenWA-" + pipeId);
                SetEnvironment(start, "OPENWA_WINDOWS_CONTROL_SECRET", pipeSecret);

                child = new Process { StartInfo = start, EnableRaisingEvents = true };
                child.OutputDataReceived += (_, e) => WriteLog(e.Data);
                child.ErrorDataReceived += (_, e) => WriteLog(e.Data);
                child.Start();
                child.BeginOutputReadLine();
                child.BeginErrorReadLine();
                await child.WaitForExitAsync(cancellationToken);
                WriteLog($"Node runtime exited with code {child.ExitCode}.");
            }
            catch (OperationCanceledException) { break; }
            catch (Exception error) { WriteLog("Node runtime failed: " + error); }

            if (!cancellationToken.IsCancellationRequested)
            {
                try { await Task.Delay(TimeSpan.FromSeconds(5), cancellationToken); }
                catch (OperationCanceledException) { break; }
            }
        }
    }

    private static void SetEnvironment(ProcessStartInfo process, string key, string value) => process.Environment[key] = value;

    private static void WriteLog(string? line)
    {
        if (line is null) return;
        try
        {
            var path = Path.Combine(Program.DataRoot, "logs", $"openwa-{DateTime.UtcNow:yyyy-MM-dd}.log");
            File.AppendAllText(path, $"{DateTime.UtcNow:O} {line}{Environment.NewLine}", new UTF8Encoding(false));
            foreach (var file in new DirectoryInfo(Path.GetDirectoryName(path)!).GetFiles("openwa-*.log").OrderByDescending(f => f.Name).Skip(30))
                file.Delete();
        }
        catch { }
    }
}

internal sealed class OpenWaTray : IDisposable
{
    private readonly NotifyIcon icon;
    private readonly ContextMenuStrip menu = new();
    private readonly System.Windows.Forms.Timer timer = new() { Interval = 5000 };
    private ToolStripMenuItem? stateItem;

    public OpenWaTray()
    {
        var iconPath = Path.Combine(Program.InstallRoot, "openwa-personal.ico");
        icon = new NotifyIcon
        {
            Icon = File.Exists(iconPath) ? new Icon(iconPath) : SystemIcons.Application,
            Text = "OpenWA Personal",
            Visible = true,
            ContextMenuStrip = menu,
        };
        icon.DoubleClick += (_, _) => Open("/");
        Add("Abrir painel", (_, _) => Open("/"));
        Add("Abrir Swagger", (_, _) => Open("/api/docs"));
        menu.Items.Add(new ToolStripSeparator());
        stateItem = new ToolStripMenuItem("Estado: consultando…") { Enabled = false };
        menu.Items.Add(stateItem);
        Add("Iniciar serviço", (_, _) => RunServiceAction(c =>
        {
            c.Refresh();
            if (c.Status != ServiceControllerStatus.Running) c.Start();
            c.WaitForStatus(ServiceControllerStatus.Running, TimeSpan.FromSeconds(20));
        }));
        Add("Parar serviço", (_, _) => RunServiceAction(c =>
        {
            c.Refresh();
            if (c.Status != ServiceControllerStatus.Stopped) c.Stop();
            c.WaitForStatus(ServiceControllerStatus.Stopped, TimeSpan.FromSeconds(25));
        }));
        Add("Reiniciar serviço", (_, _) => RunServiceAction(c =>
        {
            c.Refresh();
            if (c.Status != ServiceControllerStatus.Stopped)
            {
                c.Stop();
                c.WaitForStatus(ServiceControllerStatus.Stopped, TimeSpan.FromSeconds(25));
            }
            c.Start();
            c.WaitForStatus(ServiceControllerStatus.Running, TimeSpan.FromSeconds(20));
        }));
        menu.Items.Add(new ToolStripSeparator());
        Add("Configurações", (_, _) => OpenPath(Program.StateRoot));
        Add("Logs", (_, _) => OpenPath(Path.Combine(Program.DataRoot, "logs")));
        Add("Armazenamento, backup e restauração", (_, _) => Open("/infrastructure"));
        Add("Copiar chave inicial de acesso", (_, _) => CopyBootstrapKey());
        menu.Items.Add(new ToolStripSeparator());
        Add("Sair da bandeja", (_, _) => { icon.Visible = false; Application.ExitThread(); });
        timer.Tick += (_, _) => UpdateState();
        timer.Start();
        UpdateState();
    }

    private void Add(string text, EventHandler action) => menu.Items.Add(text, null, action);

    private void UpdateState()
    {
        try
        {
            using var service = new ServiceController(Program.ServiceName);
            stateItem!.Text = "Estado: " + (service.Status switch
            {
                ServiceControllerStatus.Running => "em execução",
                ServiceControllerStatus.Stopped => "parado",
                ServiceControllerStatus.StartPending => "iniciando",
                ServiceControllerStatus.StopPending => "parando",
                _ => service.Status.ToString(),
            });
        }
        catch { stateItem!.Text = "Estado: serviço indisponível"; }
    }

    private static void RunServiceAction(Action<ServiceController> action)
    {
        try
        {
            using var service = new ServiceController(Program.ServiceName);
            action(service);
            MessageBox.Show("Comando enviado ao serviço OpenWA Personal.", "OpenWA Personal", MessageBoxButtons.OK, MessageBoxIcon.Information);
        }
        catch (Exception error)
        {
            MessageBox.Show("Não foi possível controlar o serviço. Execute esta ação com uma conta autorizada no Windows.\n\n" + error.Message,
                "OpenWA Personal", MessageBoxButtons.OK, MessageBoxIcon.Warning);
        }
    }

    private static void Open(string path)
    {
        try { Process.Start(new ProcessStartInfo("http://127.0.0.1:" + Program.Port + path) { UseShellExecute = true }); }
        catch (Exception error) { MessageBox.Show(error.Message, "OpenWA Personal"); }
    }

    private static void OpenPath(string path)
    {
        Directory.CreateDirectory(path);
        Process.Start(new ProcessStartInfo(path) { UseShellExecute = true });
    }

    private static void CopyBootstrapKey()
    {
        try
        {
            var path = Path.Combine(Program.DataRoot, ".api-key");
            if (!File.Exists(path)) { MessageBox.Show("A chave inicial estará disponível após a primeira inicialização do serviço.", "OpenWA Personal"); return; }
            Clipboard.SetText(File.ReadAllText(path).Trim());
            MessageBox.Show("Chave copiada. Cole-a na tela de acesso do painel. Guarde-a em local seguro.", "OpenWA Personal");
        }
        catch (Exception error) { MessageBox.Show(error.Message, "OpenWA Personal"); }
    }

    public void Dispose()
    {
        timer.Stop();
        timer.Dispose();
        icon.Visible = false;
        icon.Dispose();
        menu.Dispose();
    }
}
