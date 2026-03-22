using GitHub.Copilot.SDK;

namespace ChatApi.Copilot;

public class CopilotSessionManager(CopilotClientService clientService, ILogger<CopilotSessionManager> logger)
{
    private readonly SemaphoreSlim _semaphore = new(1, 1);
    private CopilotSession? _activeSession;
    private string? _activeSessionId;

    public string? ActiveSessionId => _activeSessionId;

    public async Task<CopilotSession> AcquireSessionAsync(SessionConfig config, CancellationToken ct = default)
    {
        await _semaphore.WaitAsync(ct);
        try
        {
            if (_activeSession is not null)
            {
                logger.LogInformation("Releasing previous session {SessionId}", _activeSessionId);
                await _activeSession.DisposeAsync();
            }

            var session = await clientService.Client.CreateSessionAsync(config);
            _activeSession = session;
            _activeSessionId = config.SessionId ?? Guid.NewGuid().ToString();
            logger.LogInformation("Acquired Copilot session {SessionId}", _activeSessionId);
            return session;
        }
        finally
        {
            _semaphore.Release();
        }
    }

    public async Task ReleaseSessionAsync()
    {
        await _semaphore.WaitAsync();
        try
        {
            if (_activeSession is not null)
            {
                logger.LogInformation("Releasing Copilot session {SessionId}", _activeSessionId);
                await _activeSession.DisposeAsync();
                _activeSession = null;
                _activeSessionId = null;
            }
        }
        finally
        {
            _semaphore.Release();
        }
    }
}
