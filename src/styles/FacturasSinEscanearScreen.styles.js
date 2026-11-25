import { StyleSheet } from 'react-native';
import Theme from '../constants/Theme';

const C = Theme.colors;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: C.background,
  },
  listContent: {
    padding: Theme.spacing.lg,
    paddingBottom: Theme.spacing.xxxl,
  },
  cabecera: {
    gap: 10,
    marginBottom: Theme.spacing.md,
  },
  statsRow: {
    flexDirection: 'row',
    gap: 10,
  },
  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: C.surface,
    borderRadius: Theme.radius.md,
    borderWidth: 1,
    borderColor: C.border,
    paddingHorizontal: 12,
    height: 44,
    gap: 8,
  },
  searchInput: {
    flex: 1,
    fontSize: 14,
    color: C.text,
    paddingVertical: 0,
  },
  chipsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  chip: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: Theme.radius.pill,
    borderWidth: 1,
    borderColor: C.border,
    backgroundColor: C.surface,
  },
  chipActivo: {
    backgroundColor: C.primary,
    borderColor: C.primary,
  },
  chipText: {
    fontSize: 12,
    fontWeight: '600',
    color: C.text,
  },
  chipTextActivo: {
    color: C.white,
  },
  actualizado: {
    fontSize: 12,
    color: C.muted,
  },
  card: {
    backgroundColor: C.surface,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: C.border,
    borderLeftWidth: 5,
    padding: Theme.spacing.lg,
    marginBottom: Theme.spacing.md,
    gap: 6,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 8,
  },
  factNum: {
    fontFamily: Theme.fontMono,
    fontSize: 16,
    fontWeight: '700',
    color: C.text,
  },
  cliente: {
    fontSize: 14,
    fontWeight: '600',
    color: C.text,
  },
  coCli: {
    fontSize: 12,
    color: C.muted,
  },
  metaRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 4,
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: C.border,
    gap: 8,
  },
  metaCol: {
    flex: 1,
    gap: 2,
  },
  metaTexto: {
    fontSize: 12,
    color: C.muted,
  },
  montoBox: {
    alignItems: 'flex-end',
  },
  montoPrincipal: {
    fontSize: 15,
    fontWeight: '700',
    color: C.dark,
  },
  montoSub: {
    fontSize: 11,
    color: C.muted,
  },
  centrado: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 60,
    paddingHorizontal: 24,
  },
  textoVacio: {
    marginTop: Theme.spacing.md,
    fontSize: 15,
    color: C.muted,
    textAlign: 'center',
  },
});

export default styles;
