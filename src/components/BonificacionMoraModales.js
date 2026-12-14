import React from 'react';
import {
  Modal,
  View,
  Text,
  FlatList,
  TouchableOpacity,
  StyleSheet,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import Theme from '../constants/Theme';
import { Pill } from './ui';

const C = Theme.colors;
const money = (v) =>
  Number(v || 0).toLocaleString(undefined, {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });

export function FacturasBloqueadasModal({ visible, onClose, data }) {
  const facturas = data?.facturasBloqueadas?.facturas || [];
  const retenidoTotal = Number(data?.retenciones?.retenidoActualUsd) || 0;
  const liberadoTotal = Number(data?.retenciones?.liberadoPorPagarUsd) || 0;
  const saldoVencido = Number(data?.facturasBloqueadas?.saldoTotalUsd) || 0;

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <View style={ms.backdrop}>
        <View style={ms.sheet}>
          <View style={ms.header}>
            <View style={{ flex: 1 }}>
              <Text style={ms.titulo}>Facturas bloqueadas (+31 días)</Text>
              <Text style={ms.subtitulo}>Cobrar para liberar bonificación</Text>
            </View>
            <TouchableOpacity onPress={onClose} style={ms.cerrarBtn} accessibilityLabel="Cerrar">
              <Ionicons name="close" size={22} color={C.muted} />
            </TouchableOpacity>
          </View>

          <View style={ms.resumenRow}>
            <View style={[ms.resumenCaja, { backgroundColor: C.warningSoft }]}>
              <Text style={ms.resumenLabel}>Saldo retenido</Text>
              <Text style={[ms.resumenValor, { color: C.warningText }]}>
                ${money(retenidoTotal)}
              </Text>
            </View>
            <View style={[ms.resumenCaja, { backgroundColor: C.background }]}>
              <Text style={ms.resumenLabel}>Saldo vencido</Text>
              <Text style={[ms.resumenValor, { color: C.text }]}>
                ${money(saldoVencido)}
              </Text>
            </View>
            {liberadoTotal > 0 && (
              <View style={[ms.resumenCaja, { backgroundColor: C.primaryLight }]}>
                <Text style={ms.resumenLabel}>Liberado</Text>
                <Text style={[ms.resumenValor, { color: C.primaryDark }]}>
                  +${money(liberadoTotal)}
                </Text>
              </View>
            )}
          </View>

          {facturas.length === 0 ? (
            <View style={ms.vacio}>
              <Ionicons name="checkmark-circle-outline" size={40} color={C.primary} />
              <Text style={ms.vacioTexto}>No tienes facturas bloqueadas (+31 días).</Text>
            </View>
          ) : (
            <FlatList
              data={facturas}
              keyExtractor={(item) => String(item.nro_doc)}
              contentContainerStyle={{ gap: 10, paddingBottom: 12 }}
              showsVerticalScrollIndicator={false}
              renderItem={({ item }) => (
                <View style={ms.item}>
                  <View style={ms.itemTop}>
                    <Text style={ms.itemTitulo}>Factura #{item.nro_doc}</Text>
                    <Pill tono="ambar">{item.dias_vencidos} días</Pill>
                  </View>
                  <Text style={ms.itemCliente} numberOfLines={2}>
                    {item.cli_des} ({item.co_cli})
                  </Text>
                  <View style={ms.itemFooter}>
                    <Text style={ms.itemMeta}>Vence: {item.fec_venc || 'N/D'}</Text>
                    <Text style={ms.itemMeta}>Saldo: ${money(item.saldo_usd)}</Text>
                  </View>
                  {Number(item.monto_retenido_usd) > 0 && (
                    <Text style={[ms.itemRetenido, { color: C.warningText }]}>
                      Bonificación retenida: ${money(item.monto_retenido_usd)}
                    </Text>
                  )}
                </View>
              )}
            />
          )}

          <TouchableOpacity style={ms.btnCerrar} onPress={onClose} activeOpacity={0.85}>
            <Text style={ms.btnCerrarTexto}>Cerrar</Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
}

export function ProcesosJudicialesModal({ visible, onClose, data }) {
  const clientes = data?.procesosJudiciales?.clientes || [];
  const descuentoPendiente = Number(data?.procesosJudiciales?.descuentoPendienteUsd) || 0;
  const enProcesoCount = Number(data?.procesosJudiciales?.enProcesoCount) || 0;

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <View style={ms.backdrop}>
        <View style={ms.sheet}>
          <View style={ms.header}>
            <View style={{ flex: 1 }}>
              <Text style={ms.titulo}>Clientes con procesos judiciales</Text>
              <Text style={ms.subtitulo}>
                Facturas &gt;45 días de mora · -$84 Costo honorarios profesionales
              </Text>
            </View>
            <TouchableOpacity onPress={onClose} style={ms.cerrarBtn} accessibilityLabel="Cerrar">
              <Ionicons name="close" size={22} color={C.muted} />
            </TouchableOpacity>
          </View>

          <View style={ms.resumenRow}>
            <View style={[ms.resumenCaja, { backgroundColor: C.errorSoft }]}>
              <Text style={ms.resumenLabel}>Por descontar</Text>
              <Text style={[ms.resumenValor, { color: C.errorText }]}>
                -${money(descuentoPendiente)}
              </Text>
            </View>
            <View style={[ms.resumenCaja, { backgroundColor: C.infoSoft }]}>
              <Text style={ms.resumenLabel}>En proceso</Text>
              <Text style={[ms.resumenValor, { color: C.dark }]}>{enProcesoCount}</Text>
            </View>
          </View>

          {clientes.length === 0 ? (
            <View style={ms.vacio}>
              <Ionicons name="checkmark-circle-outline" size={40} color={C.primary} />
              <Text style={ms.vacioTexto}>No tienes clientes con procesos judiciales.</Text>
            </View>
          ) : (
            <FlatList
              data={clientes}
              keyExtractor={(item) => String(item.id || item.co_cli)}
              contentContainerStyle={{ gap: 10, paddingBottom: 12 }}
              showsVerticalScrollIndicator={false}
              renderItem={({ item }) => {
                const esEnProceso = item.status === 'en_proceso';
                return (
                  <View style={ms.item}>
                    <View style={ms.itemTop}>
                      <Text style={[ms.itemTitulo, { flex: 1 }]} numberOfLines={2}>
                        {item.cli_des}
                      </Text>
                      <Pill tono={esEnProceso ? 'azul' : 'rojo'}>
                        {esEnProceso ? 'En proceso' : 'Pendiente'}
                      </Pill>
                    </View>
                    <Text style={ms.itemMeta}>
                      Código: {item.co_cli} · Mora máx.: {item.dias_mora_max} días ·{' '}
                      {item.facturas_mora_count} fact.
                    </Text>
                    <View style={ms.itemFooter}>
                      <Text style={ms.itemMeta}>Saldo mora: ${money(item.saldo_mora_usd)}</Text>
                      <Text style={[ms.itemRetenido, { color: C.errorText }]}>
                        -${money(item.monto_honorarios_usd)} Honorarios
                      </Text>
                    </View>
                  </View>
                );
              }}
            />
          )}

          <TouchableOpacity style={ms.btnCerrar} onPress={onClose} activeOpacity={0.85}>
            <Text style={ms.btnCerrarTexto}>Cerrar</Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
}

const ms = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(15, 42, 58, 0.55)',
    justifyContent: 'flex-end',
  },
  sheet: {
    backgroundColor: C.surface,
    borderTopLeftRadius: 22,
    borderTopRightRadius: 22,
    padding: 18,
    maxHeight: '82%',
    gap: 12,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
  },
  titulo: {
    fontSize: 17,
    fontWeight: '800',
    color: C.text,
  },
  subtitulo: {
    fontSize: 12,
    color: C.muted,
    marginTop: 2,
  },
  cerrarBtn: {
    padding: 4,
  },
  resumenRow: {
    flexDirection: 'row',
    gap: 8,
  },
  resumenCaja: {
    flex: 1,
    borderRadius: 12,
    padding: 10,
  },
  resumenLabel: {
    fontSize: 11,
    color: C.muted,
  },
  resumenValor: {
    fontSize: 16,
    fontWeight: '800',
    marginTop: 2,
  },
  vacio: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 28,
    gap: 8,
  },
  vacioTexto: {
    fontSize: 13,
    color: C.muted,
    textAlign: 'center',
  },
  item: {
    backgroundColor: C.background,
    borderRadius: 14,
    padding: 12,
    gap: 4,
    borderWidth: 1,
    borderColor: C.border,
  },
  itemTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  itemTitulo: {
    fontSize: 14,
    fontWeight: '700',
    color: C.text,
  },
  itemCliente: {
    fontSize: 13,
    color: C.text,
  },
  itemMeta: {
    fontSize: 12,
    color: C.muted,
  },
  itemFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 2,
  },
  itemRetenido: {
    fontSize: 12,
    fontWeight: '700',
  },
  btnCerrar: {
    backgroundColor: C.dark,
    borderRadius: 12,
    paddingVertical: 12,
    alignItems: 'center',
    marginTop: 4,
  },
  btnCerrarTexto: {
    color: C.white,
    fontWeight: '700',
    fontSize: 14,
  },
});
