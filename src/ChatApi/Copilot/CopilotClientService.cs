using GitHub.Copilot.SDK;

namespace ChatApi.Copilot;

public class CopilotClientService(ILogger<CopilotClientService> logger) : IHostedService, IAsyncDisposable
{
    private readonly CopilotClient _client = new();

    public CopilotClient Client => _client;

    public Task StartAsync(CancellationToken cancellationToken)
    {
        logger.LogInformation("Starting Copilot client");
        return Task.CompletedTask;
    }

    public async Task StopAsync(CancellationToken cancellationToken)
    {
        logger.LogInformation("Stopping Copilot client");
        await DisposeAsync();
    }

    public async ValueTask DisposeAsync()
    {
        await _client.DisposeAsync();
        GC.SuppressFinalize(this);
    }
}
