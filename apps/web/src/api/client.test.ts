import { afterEach, describe, expect, it, vi } from 'vitest';
import { DEMO_FIXTURE, createAquaRouteClient } from './client';

afterEach(() => {
  vi.restoreAllMocks();
});

describe('createAquaRouteClient api mode', () => {
  it('posts to /v1/runs with Idempotency-Key and polls poll_url for the full result', async () => {
    const serverResult = {
      ...DEMO_FIXTURE.result,
      run_id: '11111111-2222-3333-4444-555555555555',
    };
    const fetchMock = vi
      .spyOn(globalThis, 'fetch')
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify({
            run_id: serverResult.run_id,
            status: 'succeeded',
            poll_url: `/v1/runs/${serverResult.run_id}`,
          }),
          { status: 202, headers: { 'Content-Type': 'application/json' } },
        ),
      )
      .mockResolvedValueOnce(
        new Response(JSON.stringify(serverResult), {
          status: 200,
          headers: { 'Content-Type': 'application/json' },
        }),
      );

    const client = createAquaRouteClient({
      mode: 'api',
      baseUrl: 'http://127.0.0.1:8000',
    });

    const result = await client.submitRun(DEMO_FIXTURE.request, 'ui-smoke-key');

    expect(result).toEqual(serverResult);
    expect(fetchMock).toHaveBeenCalledTimes(2);
    expect(fetchMock).toHaveBeenNthCalledWith(
      1,
      'http://127.0.0.1:8000/v1/runs',
      expect.objectContaining({
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Idempotency-Key': 'ui-smoke-key',
        },
        body: JSON.stringify(DEMO_FIXTURE.request),
      }),
    );
    expect(fetchMock).toHaveBeenNthCalledWith(
      2,
      `http://127.0.0.1:8000/v1/runs/${serverResult.run_id}`,
    );
  });

  it('surfaces FastAPI error detail code and message on rejection', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce(
      new Response(
        JSON.stringify({
          detail: {
            code: 'UNSUPPORTED_FIXTURE',
            message: 'Request does not match a canonical fixture',
            retryable: false,
          },
        }),
        { status: 422, headers: { 'Content-Type': 'application/json' } },
      ),
    );

    const client = createAquaRouteClient({
      mode: 'api',
      baseUrl: 'http://127.0.0.1:8000',
    });

    await expect(
      client.submitRun(DEMO_FIXTURE.request, 'ui-bad-key'),
    ).rejects.toThrow('UNSUPPORTED_FIXTURE: Request does not match a canonical fixture');
  });
});
