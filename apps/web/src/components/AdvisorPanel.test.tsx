import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { createAquaRouteClient } from '../api/client';
import { AdvisorPanel } from './AdvisorPanel';

afterEach(() => vi.unstubAllGlobals());

describe('advisor', () => {
  it('sends the question for the selected run and displays the grounded response', async () => {
    const fetchMock = vi.fn().mockResolvedValue({ ok: true, json: async () => ({ answer: 'Stored result.', mode: 'template', evidence: ['run-42'] }) });
    vi.stubGlobal('fetch', fetchMock);
    render(<AdvisorPanel client={createAquaRouteClient({ mode: 'api', baseUrl: 'https://example.test' })} runId="run-42" />);
    fireEvent.change(screen.getByLabelText('Your question'), { target: { value: 'What happened?' } });
    fireEvent.click(screen.getByRole('button', { name: 'Ask about this run' }));
    await waitFor(() => expect(screen.getByText('Stored result.')).toBeInTheDocument());
    expect(fetchMock).toHaveBeenCalledWith('https://example.test/v1/advisor', expect.objectContaining({ body: JSON.stringify({ run_id: 'run-42', question: 'What happened?' }) }));
    expect(screen.getByText('Answer mode: template')).toBeInTheDocument();
    expect(screen.getByText('Evidence: run-42')).toBeInTheDocument();
  });
});
