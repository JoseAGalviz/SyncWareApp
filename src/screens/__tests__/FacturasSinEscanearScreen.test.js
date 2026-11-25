/* eslint-disable no-undef */
import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react-native';

jest.mock('@react-navigation/native', () => ({ useIsFocused: () => true }));
jest.mock('@expo/vector-icons', () => ({ Ionicons: () => null }));
jest.mock('../../context/AuthContext', () => ({
  useAuth: jest.fn(),
}));
jest.mock('../../services/api', () => ({
  api: { get: jest.fn() },
}));

import FacturasSinEscanearScreen from '../FacturasSinEscanearScreen';
import { useAuth } from '../../context/AuthContext';
import { api } from '../../services/api';

const FACTURAS_MOCK = [
  {
    fact_num: '72190001',
    co_cli: 'C001',
    cli_des: 'FARMACIA CENTRAL',
    co_ven: 'V10',
    fec_emis: '2026-11-18',
    fe_us_in: '2026-11-18T10:30:00.000-04:00',
    fec_venc: '2026-12-06',
    tot_neto_usd: 250.5,
    saldo_usd: 250.5,
    horas_transcurridas: 170,
  },
  {
    fact_num: '72190099',
    co_cli: 'C002',
    cli_des: 'CLINICA NORTE',
    co_ven: 'V10',
    fec_emis: '2026-11-21',
    fe_us_in: '2026-11-21T08:15:00.000-04:00',
    fec_venc: '2026-12-09',
    tot_neto_usd: 100,
    saldo_usd: 80,
    horas_transcurridas: 96,
  },
];

beforeEach(() => {
  jest.clearAllMocks();
  useAuth.mockReturnValue({ user: { co_ven: 'V10' } });
  api.get.mockResolvedValue({ total: 2, facturas: FACTURAS_MOCK });
});

test('consulta /api/facturas/sin-escanear con co_ven, horas=72 y dias=90 y muestra las facturas', async () => {
  render(<FacturasSinEscanearScreen />);

  await waitFor(() => {
    expect(api.get).toHaveBeenCalledWith('/api/facturas/sin-escanear?co_ven=V10&horas=72&dias=90');
  });

  expect(await screen.findByText('#72190001')).toBeTruthy();
  expect(screen.getByText('FARMACIA CENTRAL')).toBeTruthy();
  expect(screen.getByText('7d 2h sin escanear')).toBeTruthy();
  expect(screen.getByText('#72190099')).toBeTruthy();
  expect(screen.getByText('4d 0h sin escanear')).toBeTruthy();
});

test('filtra por número o cliente y permite cambiar el rango de días', async () => {
  render(<FacturasSinEscanearScreen />);
  await screen.findByText('#72190001');

  fireEvent.changeText(screen.getByPlaceholderText('Buscar por factura o cliente...'), 'norte');
  expect(screen.queryByText('#72190001')).toBeNull();
  expect(screen.getByText('#72190099')).toBeTruthy();

  fireEvent.press(screen.getByText('Últimos 30d'));
  await waitFor(() => {
    expect(api.get).toHaveBeenCalledWith('/api/facturas/sin-escanear?co_ven=V10&horas=72&dias=30');
  });
});

test('muestra estado vacío cuando no hay facturas pendientes', async () => {
  api.get.mockResolvedValue({ total: 0, facturas: [] });
  render(<FacturasSinEscanearScreen />);

  expect(
    await screen.findByText('No tienes facturas con más de 72 horas sin escanear en los últimos 90 días.')
  ).toBeTruthy();
});

test('muestra aviso si el usuario no tiene código de vendedor', async () => {
  useAuth.mockReturnValue({ user: {} });
  render(<FacturasSinEscanearScreen />);

  expect(await screen.findByText('Tu usuario no tiene código de vendedor.')).toBeTruthy();
  expect(api.get).not.toHaveBeenCalled();
});
