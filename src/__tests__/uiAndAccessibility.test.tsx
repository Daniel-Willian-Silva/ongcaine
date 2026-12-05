import '@testing-library/jest-dom/vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';

vi.mock('../services/firebase', () => ({
  db: {},
  auth: { currentUser: null },
  googleProvider: {},
  OperationType: {
    CREATE: 'create',
    UPDATE: 'update',
    DELETE: 'delete',
    LIST: 'list',
    GET: 'get',
    WRITE: 'write',
  },
  handleFirestoreError: vi.fn(),
}));

vi.mock('../services/firestoreData', () => ({
  fetchPublishedProjects: vi.fn().mockResolvedValue([]),
  fetchPublishedPublications: vi.fn().mockResolvedValue([]),
  fetchTransparencyLedger: vi.fn().mockResolvedValue({
    entries: [],
    totalAmountCents: 0,
    confirmedCount: 0,
  }),
  fetchInstitutionalSettings: vi.fn().mockResolvedValue(null),
  createContactMessageRecord: vi.fn().mockResolvedValue(undefined),
  createPendingDonationRecord: vi.fn().mockResolvedValue(undefined),
}));

import App from '../App';

afterEach(() => {
  cleanup();
  localStorage.clear();
  window.location.hash = '#/';
});

describe('ONG CAINE accessibility, theme, i18n, and navigation', () => {
  it('renders Portuguese institutional content, skip link, and official channels', () => {
    render(<App />);
    expect(screen.getByText('Pular para o conteúdo principal')).toBeInTheDocument();
    expect(screen.getAllByText('ONG CAINE').length).toBeGreaterThan(0);
    expect(screen.getByText('WhatsApp (+55 81 98322-3220)')).toBeInTheDocument();
  });

  it('switches font scales (85%, 100%, 115%, 130%) and dark/light theme cleanly', () => {
    render(<App />);

    const increaseBtn = screen.getByRole('button', { name: 'Aumentar fonte' });
    const decreaseBtn = screen.getByRole('button', { name: 'Diminuir fonte' });
    const resetBtn = screen.getByRole('button', { name: 'Tamanho padrão da fonte' });

    fireEvent.click(increaseBtn);
    expect(document.documentElement.style.fontSize).toBe('115%');
    fireEvent.click(increaseBtn);
    expect(document.documentElement.style.fontSize).toBe('130%');
    fireEvent.click(resetBtn);
    expect(document.documentElement.style.fontSize).toBe('100%');
    fireEvent.click(decreaseBtn);
    expect(document.documentElement.style.fontSize).toBe('85%');

    const themeBtn = screen.getByRole('button', { name: /modo/i });
    const wasDark = document.documentElement.classList.contains('dark');
    fireEvent.click(themeBtn);
    expect(document.documentElement.classList.contains('dark')).toBe(!wasDark);
  });

  it('switches instantaneously between pt-BR, en, and es', () => {
    render(<App />);

    const langSelect = screen.getByLabelText('Idioma');
    fireEvent.change(langSelect, { target: { value: 'en' } });
    expect(document.documentElement.lang).toBe('en');
    expect(screen.getByText('Skip to main content')).toBeInTheDocument();

    fireEvent.change(langSelect, { target: { value: 'es' } });
    expect(document.documentElement.lang).toBe('es');
    expect(screen.getByText('Saltar al contenido principal')).toBeInTheDocument();
  });

  it('blocks contact submission without LGPD consent', () => {
    window.location.hash = '#/contato';
    render(<App />);

    fireEvent.change(screen.getByLabelText(/Nome completo/i), {
      target: { value: 'Ana Clara' },
    });
    fireEvent.change(screen.getByLabelText(/Telefone \/ WhatsApp/i), {
      target: { value: '81988887777' },
    });
    fireEvent.change(screen.getByLabelText(/Descrição da mensagem/i), {
      target: { value: 'Quero doar cestas básicas.' },
    });

    fireEvent.click(screen.getByRole('button', { name: /Enviar mensagem/i }));
    expect(
      screen.getByText(/É obrigatório aceitar a política de privacidade \(LGPD\)/i),
    ).toBeInTheDocument();
  });

  it('shows R$ 5,00 Pix minimum, QR/payment key options, and directs food donations to Instagram', () => {
    window.location.hash = '#/como-ajudar';
    render(<App />);

    expect(screen.getByText(/Doação mínima via Pix: R\$ 5,00/i)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /^QR Code Pix$/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /^Chave de pagamento$/i })).toBeInTheDocument();

    const foodLink = screen.getByRole('link', { name: /Combinar pelo Instagram \(@ongcaine\)/i });
    expect(foodLink).toHaveAttribute('href', 'https://www.instagram.com/ongcaine/');
    expect(foodLink).toHaveAttribute('target', '_blank');
  });
});
