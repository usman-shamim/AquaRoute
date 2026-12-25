import { fireEvent, render, screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import App from './App';

describe('AquaRoute synthetic-first UI', () => {
  it('renders canonical baseline fixture values, synthetic badge, and missing map key state', () => {
    render(<App />);

    expect(screen.getByRole('heading', { name: 'AquaRoute', level: 1 })).toBeInTheDocument();
    expect(screen.getByText(/Offline fixture mode/i)).toBeInTheDocument();
    expect(screen.getByTestId('map-key-missing')).toHaveTextContent(
      /VITE_GOOGLE_MAPS_API_KEY/i,
    );

    // Canonical demo-001 values
    expect(screen.getByText(/400 m³/)).toBeInTheDocument();
    expect(screen.getByText(/180 m³/)).toBeInTheDocument();
    expect(screen.getAllByText(/220 m³/).length).toBeGreaterThan(0);
    expect(screen.getByText(/300 s/)).toBeInTheDocument();
    expect(screen.getAllByText(/Unavailable \(null\)/i).length).toBeGreaterThan(0);
  });

  it('switches to keyboard-accessible edge table and shows closed assumption separately', () => {
    render(<App />);

    fireEvent.click(screen.getByRole('button', { name: 'Edge table' }));
    const table = screen.getByRole('table', {
      name: /Keyboard-accessible table of directed edges/i,
    });
    expect(within(table).getByText('bd')).toBeInTheDocument();
    expect(within(table).getByText('Closed assumption')).toBeInTheDocument();

    expect(screen.getByText(/Road Exposure \(Observed \/ Modeled\)/i)).toBeInTheDocument();
    expect(screen.getByText(/Road Closure \(Independent Assumption\)/i)).toBeInTheDocument();
  });

  it('shows stale warning when form is edited and allows switching to demo-002 fixture', () => {
    render(<App />);

    const capacityInput = screen.getByLabelText(/^Drainage capacity \(m³\/s\)/i);
    fireEvent.change(capacityInput, { target: { value: '0.07' } });
    expect(screen.getByText(/Stale vs loaded result/i)).toBeInTheDocument();

    const preset = screen.getByLabelText(/Canonical fixture preset/i);
    fireEvent.change(preset, { target: { value: 'demo-002' } });
    expect(screen.getByText(/Matches loaded result/i)).toBeInTheDocument();
    expect(screen.getByText(/324 m³/)).toBeInTheDocument();
    expect(screen.getAllByText(/76 m³/).length).toBeGreaterThan(0);
  });

  it('renders matched comparison and sources/limitations tabs', () => {
    render(<App />);

    fireEvent.click(screen.getByRole('button', { name: 'Compare Interventions' }));
    expect(screen.getByRole('heading', { name: /Matched Intervention Comparison/i })).toBeInTheDocument();
    expect(screen.getByText(/documented −144 m³ delta/i)).toBeInTheDocument();
    expect(screen.getByText(/documented 0 s detour delta/i)).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Sources & Limitations' }));
    expect(screen.getByRole('heading', { name: /Sources, Provenance & Limitations/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Export replayable JSON/i })).toBeInTheDocument();
  });
});
