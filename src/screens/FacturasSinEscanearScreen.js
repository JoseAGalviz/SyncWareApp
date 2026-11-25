import React, { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  FlatList,
  ActivityIndicator,
  RefreshControl,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useIsFocused } from '@react-navigation/native';
import { API_ENDPOINTS } from '../constants/Config';
import { api } from '../services/api';
import { useAuth } from '../context/AuthContext';
import Theme from '../constants/Theme';
import { Pill, Stat } from '../components/ui';
import styles from '../styles/FacturasSinEscanearScreen.styles';

// Facturas del vendedor con más de 72 horas desde su creación en Profit (fe_us_in)
// y campo8 vacío (sin escanear en la app). Endpoint: GET /api/facturas/sin-escanear.

const HORAS_MIN = 72;
const HORAS_CRITICO = 168; // 7 días
const RANGOS_DIAS = [30, 60, 90, 180];

// fe_us_in llega como ISO con offset -04:00 (ej. "2026-11-20T14:35:00.000-04:00").
// Tomamos fecha y hora directo del string para no depender de la zona del dispositivo.
function formatearCreacion(iso) {
  if (!iso) return 'N/D';
  const [fecha, resto = ''] = String(iso).split('T');
  const [y, m, d] = fecha.split('-');
  const hora = resto.slice(0, 5);
  return hora ? `${d}/${m}/${y} ${hora}` : `${d}/${m}/${y}`;
}

function formatearFecha(ymd) {
  if (!ymd) return 'N/D';
  const [y, m, d] = String(ymd).slice(0, 10).split('-');
  return `${d}/${m}/${y}`;
}

function formatearHoras(horas) {
  if (horas == null || !Number.isFinite(horas)) return '+72h';
  const h = Math.max(0, Math.floor(horas));
  const dias = Math.floor(h / 24);
  const rem = h % 24;
  return dias > 0 ? `${dias}d ${rem}h` : `${h}h`;
}

function formatearUsd(monto) {
  if (monto == null || !Number.isFinite(Number(monto))) return null;
  return `$${Number(monto).toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

const FacturaCard = React.memo(({ item }) => {
  const critico = (item.horas_transcurridas ?? 0) >= HORAS_CRITICO;
  const bordeColor = critico ? Theme.colors.error : Theme.colors.warning;
  const montoUsd = formatearUsd(item.tot_neto_usd);
  const saldoUsd = formatearUsd(item.saldo_usd);

  return (
    <View style={[styles.card, { borderLeftColor: bordeColor }]}>
      <View style={styles.cardHeader}>
        <Text style={styles.factNum}>#{item.fact_num}</Text>
        <Pill tono={critico ? 'rojo' : 'ambar'}>
          {formatearHoras(item.horas_transcurridas)} sin escanear
        </Pill>
      </View>

      <Text style={styles.cliente} numberOfLines={2}>
        {item.cli_des || 'Cliente sin nombre'}
      </Text>
      {item.co_cli ? <Text style={styles.coCli}>Código: {item.co_cli}</Text> : null}

      <View style={styles.metaRow}>
        <View style={styles.metaCol}>
          <Text style={styles.metaTexto}>Creada: {formatearCreacion(item.fe_us_in || item.fec_emis)}</Text>
          {item.fec_venc ? <Text style={styles.metaTexto}>Vence: {formatearFecha(item.fec_venc)}</Text> : null}
        </View>
        {montoUsd ? (
          <View style={styles.montoBox}>
            <Text style={styles.montoPrincipal}>{montoUsd}</Text>
            {saldoUsd && saldoUsd !== montoUsd ? (
              <Text style={styles.montoSub}>Saldo: {saldoUsd}</Text>
            ) : null}
          </View>
        ) : null}
      </View>
    </View>
  );
});

export default function FacturasSinEscanearScreen() {
  const { user } = useAuth();
  const isFocused = useIsFocused();
  const [facturas, setFacturas] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState(null);
  const [dias, setDias] = useState(90);
  const [busqueda, setBusqueda] = useState('');
  const cargando = useRef(false);

  const cargar = useCallback(async () => {
    if (!user?.co_ven) {
      setError('Tu usuario no tiene código de vendedor.');
      setLoading(false);
      setRefreshing(false);
      return;
    }
    if (cargando.current) return;
    cargando.current = true;
    try {
      const data = await api.get(
        `${API_ENDPOINTS.FACTURAS_SIN_ESCANEAR}?co_ven=${encodeURIComponent(user.co_ven)}&horas=${HORAS_MIN}&dias=${dias}`
      );
      setFacturas(Array.isArray(data?.facturas) ? data.facturas : []);
      setError(null);
    } catch (err) {
      console.error('Error cargando facturas sin escanear:', err);
      setError('No se pudieron cargar las facturas. Desliza hacia abajo para reintentar.');
    } finally {
      cargando.current = false;
      setLoading(false);
      setRefreshing(false);
    }
  }, [user?.co_ven, dias]);

  useEffect(() => {
    if (!isFocused) return;
    setLoading(true);
    cargar();
  }, [isFocused, cargar]);

  const onRefresh = useCallback(() => {
    setRefreshing(true);
    cargar();
  }, [cargar]);

  const visibles = useMemo(() => {
    const q = busqueda.trim().toLowerCase();
    if (!q) return facturas;
    return facturas.filter(
      (f) =>
        String(f.fact_num || '').toLowerCase().includes(q) ||
        String(f.cli_des || '').toLowerCase().includes(q) ||
        String(f.co_cli || '').toLowerCase().includes(q)
    );
  }, [facturas, busqueda]);

  const resumen = useMemo(() => {
    const criticas = visibles.filter((f) => (f.horas_transcurridas ?? 0) >= HORAS_CRITICO).length;
    const totalUsd = visibles.reduce((acc, f) => acc + (Number(f.tot_neto_usd) || 0), 0);
    return { criticas, totalUsd };
  }, [visibles]);

  if (loading) {
    return (
      <View style={[styles.container, styles.centrado]}>
        <ActivityIndicator size="large" color={Theme.colors.primary} />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <FlatList
        data={visibles}
        keyExtractor={(f) => String(f.fact_num)}
        renderItem={({ item }) => <FacturaCard item={item} />}
        contentContainerStyle={styles.listContent}
        ListHeaderComponent={
          <View style={styles.cabecera}>
            <View style={styles.statsRow}>
              <Stat
                label="Sin escanear (+72h)"
                valor={visibles.length}
                color={visibles.length > 0 ? Theme.colors.warningDark : Theme.colors.success}
              />
              <Stat
                label="Más de 7 días"
                valor={resumen.criticas}
                color={resumen.criticas > 0 ? Theme.colors.error : Theme.colors.muted}
              />
            </View>

            <View style={styles.searchBox}>
              <Ionicons name="search-outline" size={18} color={Theme.colors.muted} />
              <TextInput
                style={styles.searchInput}
                value={busqueda}
                onChangeText={setBusqueda}
                placeholder="Buscar por factura o cliente..."
                placeholderTextColor={Theme.colors.light}
                autoCorrect={false}
              />
              {busqueda ? (
                <TouchableOpacity onPress={() => setBusqueda('')} accessibilityLabel="Limpiar búsqueda">
                  <Ionicons name="close-circle" size={18} color={Theme.colors.muted} />
                </TouchableOpacity>
              ) : null}
            </View>

            <View style={styles.chipsRow}>
              {RANGOS_DIAS.map((d) => (
                <TouchableOpacity
                  key={d}
                  style={[styles.chip, dias === d && styles.chipActivo]}
                  onPress={() => setDias(d)}
                >
                  <Text style={[styles.chipText, dias === d && styles.chipTextActivo]}>
                    Últimos {d}d
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            {resumen.totalUsd > 0 ? (
              <Text style={styles.actualizado}>
                Total mostrado: {formatearUsd(resumen.totalUsd)} · Ordenadas de la más antigua a la más reciente
              </Text>
            ) : null}
          </View>
        }
        ListEmptyComponent={
          <View style={styles.centrado}>
            <Ionicons
              name={error ? 'alert-circle-outline' : 'checkmark-circle-outline'}
              size={56}
              color={error ? Theme.colors.error : Theme.colors.primary}
            />
            <Text style={styles.textoVacio}>
              {error || `No tienes facturas con más de ${HORAS_MIN} horas sin escanear en los últimos ${dias} días.`}
            </Text>
          </View>
        }
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            colors={[Theme.colors.primary]}
            tintColor={Theme.colors.primary}
          />
        }
      />
    </View>
  );
}
