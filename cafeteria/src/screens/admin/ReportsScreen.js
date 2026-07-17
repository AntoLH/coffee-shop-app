import * as FileSystem from 'expo-file-system/legacy';
import * as Print from 'expo-print';
import * as Sharing from 'expo-sharing';
import React, { useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  Platform,
  ScrollView,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import * as XLSX from 'xlsx';
import { getReporteInventario, getReporteProductos, getReporteVentas } from '../../api/reportes';
import { AppText, AppToast } from '../../components/common';
import { AdminShell } from '../../components/layout';
import { SCREENS } from '../../constants';
import { colors } from '../../theme/colors';
import { borderRadius, shadows, spacing } from '../../theme/spacing';

const todayStr = () => new Date().toISOString().slice(0, 10);
const firstOfMonth = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-01`;
};

const TABS = ['Ventas', 'Productos', 'Inventario'];

async function exportXLSX(sheetData, sheetName, filename) {
  const ws = XLSX.utils.aoa_to_sheet(sheetData);
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, sheetName);

  if (Platform.OS === 'web') {
    const wbout = XLSX.write(wb, { type: 'base64', bookType: 'xlsx' });
    const a = document.createElement('a');
    a.setAttribute('href', 'data:application/vnd.openxmlformats-officedocument.spreadsheetml.sheet;base64,' + wbout);
    a.setAttribute('download', filename);
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    return;
  }

  const wbout = XLSX.write(wb, { type: 'base64', bookType: 'xlsx' });
  const uri = FileSystem.cacheDirectory + filename;
  await FileSystem.writeAsStringAsync(uri, wbout, { encoding: FileSystem.EncodingType.Base64 });
  await Sharing.shareAsync(uri, { mimeType: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
}

async function exportPDF(html, filename) {
  if (Platform.OS === 'web') {
    const w = window.open('', '_blank');
    w.document.write(html);
    w.document.close();
    w.print();
    return;
  }

  const { uri } = await Print.printToFileAsync({ html });
  await Sharing.shareAsync(uri, { mimeType: 'application/pdf', UTI: 'com.adobe.pdf' });
}

function FilterBar({ desde, hasta, onDesde, onHasta, onCargar, loading }) {
  return (
    <View style={styles.filterBar}>
      <View style={styles.filterField}>
        <AppText variant="caption" style={styles.filterLabel}>Desde</AppText>
        <TextInput
          style={styles.filterInput}
          value={desde}
          onChangeText={onDesde}
          placeholder="YYYY-MM-DD"
          placeholderTextColor={colors.textDisabled}
          keyboardType="numbers-and-punctuation"
        />
      </View>
      <View style={styles.filterField}>
        <AppText variant="caption" style={styles.filterLabel}>Hasta</AppText>
        <TextInput
          style={styles.filterInput}
          value={hasta}
          onChangeText={onHasta}
          placeholder="YYYY-MM-DD"
          placeholderTextColor={colors.textDisabled}
          keyboardType="numbers-and-punctuation"
        />
      </View>
      <TouchableOpacity style={styles.cargarBtn} onPress={onCargar} disabled={loading}>
        {loading
          ? <ActivityIndicator color="#fff" size="small" />
          : <AppText style={{ color: '#fff' }}>Cargar</AppText>}
      </TouchableOpacity>
    </View>
  );
}

function TabVentas() {
  const [desde, setDesde] = useState(firstOfMonth());
  const [hasta, setHasta] = useState(todayStr());
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [exporting, setExporting] = useState(false);
  const [toast, setToast] = useState(null);

  const showToast = (msg, v = 'success') => {
    setToast({ message: msg, variant: v });
    setTimeout(() => setToast(null), 2500);
  };

  const cargar = async () => {
    setLoading(true);
    try {
      setData(await getReporteVentas(desde, hasta));
    } catch {
      showToast('Error al cargar ventas', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleXLSX = async () => {
    if (!data) return;
    setExporting(true);
    try {
      const headers = ['Pedido', 'Fecha', 'Mesa', 'Cliente', 'Total', 'Método', 'Items'];
      const rows = data.ventas.map((v) => [
        v.id_pedido, v.fecha, v.num_mesa, v.nombre_cliente,
        Number(v.total), v.metodo_pago, v.items.join(', '),
      ]);
      await exportXLSX([headers, ...rows], 'Ventas', `reporte_ventas_${desde}.xlsx`);
    } catch {
      showToast('Error al exportar', 'error');
    } finally {
      setExporting(false);
    }
  };

  const handlePDF = async () => {
    if (!data) return;
    setExporting(true);
    try {
      const filas = data.ventas.map((v) => `
        <tr>
          <td>${v.id_pedido}</td><td>${v.fecha}</td><td>${v.num_mesa}</td>
          <td>${v.nombre_cliente}</td><td>$${Number(v.total).toFixed(2)}</td>
          <td>${v.metodo_pago}</td><td>${v.items.join(', ')}</td>
        </tr>`).join('');
      const html = `<html><body style="font-family:sans-serif;padding:16px">
        <h2>Reporte de Ventas</h2>
        <p>${desde} al ${hasta} &nbsp;·&nbsp; Total: $${Number(data.total_ventas).toFixed(2)} &nbsp;·&nbsp; Pedidos: ${data.total_pedidos}</p>
        <table border="1" cellpadding="6" cellspacing="0" style="border-collapse:collapse;width:100%;font-size:11px">
          <tr style="background:#f0f0f0"><th>ID</th><th>Fecha</th><th>Mesa</th><th>Cliente</th><th>Total</th><th>Método</th><th>Items</th></tr>
          ${filas}
        </table></body></html>`;
      await exportPDF(html, `reporte_ventas_${desde}.pdf`);
    } catch {
      showToast('Error al exportar', 'error');
    } finally {
      setExporting(false);
    }
  };

  return (
    <View style={{ flex: 1 }}>
      <FilterBar desde={desde} hasta={hasta} onDesde={setDesde} onHasta={setHasta} onCargar={cargar} loading={loading} />
      {data && (
        <View style={styles.summaryRow}>
          <View style={styles.summaryCard}>
            <AppText variant="caption" color={colors.textSecondary}>Total vendido</AppText>
            <AppText variant="heading">${Number(data.total_ventas).toFixed(2)}</AppText>
          </View>
          <View style={styles.summaryCard}>
            <AppText variant="caption" color={colors.textSecondary}>Pedidos</AppText>
            <AppText variant="heading">{data.total_pedidos}</AppText>
          </View>
        </View>
      )}
      {data && (
        <View style={styles.exportRow}>
          <TouchableOpacity style={styles.exportBtn} onPress={handleXLSX} disabled={exporting}>
            <AppText style={{ color: '#fff' }}>XLSX</AppText>
          </TouchableOpacity>
          <TouchableOpacity style={[styles.exportBtn, { backgroundColor: colors.error }]} onPress={handlePDF} disabled={exporting}>
            <AppText style={{ color: '#fff' }}>PDF</AppText>
          </TouchableOpacity>
        </View>
      )}
      {data && (
        <FlatList
          data={data.ventas}
          keyExtractor={(v) => String(v.id_pago)}
          contentContainerStyle={styles.listContent}
          renderItem={({ item }) => (
            <View style={styles.itemCard}>
              <View style={styles.itemHeader}>
                <AppText variant="label">Pedido #{item.id_pedido} · Mesa {item.num_mesa}</AppText>
                <AppText variant="label" color={colors.success}>${Number(item.total).toFixed(2)}</AppText>
              </View>
              <AppText variant="caption" color={colors.textSecondary}>
                {item.fecha} · {item.nombre_cliente} · {item.metodo_pago}
              </AppText>
              <AppText variant="caption" color={colors.textSecondary}>{item.items.join(', ')}</AppText>
            </View>
          )}
          ListEmptyComponent={<AppText style={styles.emptyText} color={colors.textDisabled}>Sin ventas en el período</AppText>}
        />
      )}
      {toast && <AppToast message={toast.message} variant={toast.variant} />}
    </View>
  );
}

function TabProductos() {
  const [desde, setDesde] = useState(firstOfMonth());
  const [hasta, setHasta] = useState(todayStr());
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [exporting, setExporting] = useState(false);
  const [toast, setToast] = useState(null);

  const showToast = (msg, v = 'success') => {
    setToast({ message: msg, variant: v });
    setTimeout(() => setToast(null), 2500);
  };

  const cargar = async () => {
    setLoading(true);
    try {
      setData(await getReporteProductos(desde, hasta));
    } catch {
      showToast('Error al cargar', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleXLSX = async () => {
    if (!data) return;
    setExporting(true);
    try {
      const headers = ['Producto', 'Categoría', 'Vendidos', 'Total $'];
      const rows = data.productos.map((p) => [p.nombre, p.categoria ?? '', p.cantidad_vendida, Number(p.total_ventas)]);
      await exportXLSX([headers, ...rows], 'Productos', `reporte_productos_${desde}.xlsx`);
    } catch {
      showToast('Error al exportar', 'error');
    } finally {
      setExporting(false);
    }
  };

  const handlePDF = async () => {
    if (!data) return;
    setExporting(true);
    try {
      const filas = data.productos.map((p, i) => `
        <tr>
          <td>${i + 1}</td><td>${p.nombre}</td><td>${p.categoria ?? ''}</td>
          <td>${p.cantidad_vendida}</td><td>$${Number(p.total_ventas).toFixed(2)}</td>
        </tr>`).join('');
      const html = `<html><body style="font-family:sans-serif;padding:16px">
        <h2>Reporte de Productos</h2>
        <p>${desde} al ${hasta}</p>
        <table border="1" cellpadding="6" cellspacing="0" style="border-collapse:collapse;width:100%;font-size:12px">
          <tr style="background:#f0f0f0"><th>#</th><th>Producto</th><th>Categoría</th><th>Vendidos</th><th>Total</th></tr>
          ${filas}
        </table></body></html>`;
      await exportPDF(html, `reporte_productos_${desde}.pdf`);
    } catch {
      showToast('Error al exportar', 'error');
    } finally {
      setExporting(false);
    }
  };

  return (
    <View style={{ flex: 1 }}>
      <FilterBar desde={desde} hasta={hasta} onDesde={setDesde} onHasta={setHasta} onCargar={cargar} loading={loading} />
      {data && (
        <View style={styles.exportRow}>
          <TouchableOpacity style={styles.exportBtn} onPress={handleXLSX} disabled={exporting}>
            <AppText style={{ color: '#fff' }}>XLSX</AppText>
          </TouchableOpacity>
          <TouchableOpacity style={[styles.exportBtn, { backgroundColor: colors.error }]} onPress={handlePDF} disabled={exporting}>
            <AppText style={{ color: '#fff' }}>PDF</AppText>
          </TouchableOpacity>
        </View>
      )}
      {data && (
        <FlatList
          data={data.productos}
          keyExtractor={(p) => String(p.id_producto)}
          contentContainerStyle={styles.listContent}
          renderItem={({ item, index }) => (
            <View style={styles.itemCard}>
              <View style={styles.itemHeader}>
                <AppText variant="label">#{index + 1} {item.nombre}</AppText>
                <AppText variant="label" color={colors.primary}>{item.cantidad_vendida} uds.</AppText>
              </View>
              <AppText variant="caption" color={colors.textSecondary}>
                {item.categoria ?? 'Sin categoría'} · Total: ${Number(item.total_ventas).toFixed(2)}
              </AppText>
            </View>
          )}
          ListEmptyComponent={<AppText style={styles.emptyText} color={colors.textDisabled}>Sin datos en el período</AppText>}
        />
      )}
      {toast && <AppToast message={toast.message} variant={toast.variant} />}
    </View>
  );
}

function TabInventario() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [exporting, setExporting] = useState(false);
  const [toast, setToast] = useState(null);

  const showToast = (msg, v = 'success') => {
    setToast({ message: msg, variant: v });
    setTimeout(() => setToast(null), 2500);
  };

  const cargar = async () => {
    setLoading(true);
    try {
      setData(await getReporteInventario());
    } catch {
      showToast('Error al cargar', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleXLSX = async () => {
    if (!data) return;
    setExporting(true);
    try {
      const headers = ['Ingrediente', 'Stock total', 'Unidad', 'Entradas'];
      const rows = data.ingredientes.map((i) => [i.nombre, Number(i.stock_total), i.unidad, i.entradas]);
      await exportXLSX([headers, ...rows], 'Inventario', `reporte_inventario_${todayStr()}.xlsx`);
    } catch {
      showToast('Error al exportar', 'error');
    } finally {
      setExporting(false);
    }
  };

  const handlePDF = async () => {
    if (!data) return;
    setExporting(true);
    try {
      const filas = data.ingredientes.map((i) => `
        <tr>
          <td>${i.nombre}</td><td>${Number(i.stock_total)}</td>
          <td>${i.unidad}</td><td>${i.entradas}</td>
        </tr>`).join('');
      const html = `<html><body style="font-family:sans-serif;padding:16px">
        <h2>Reporte de Inventario</h2>
        <p>${data.fecha_consulta}</p>
        <table border="1" cellpadding="6" cellspacing="0" style="border-collapse:collapse;width:100%;font-size:12px">
          <tr style="background:#f0f0f0"><th>Ingrediente</th><th>Stock</th><th>Unidad</th><th>Entradas</th></tr>
          ${filas}
        </table></body></html>`;
      await exportPDF(html, `reporte_inventario_${todayStr()}.pdf`);
    } catch {
      showToast('Error al exportar', 'error');
    } finally {
      setExporting(false);
    }
  };

  return (
    <View style={{ flex: 1 }}>
      <View style={styles.filterBar}>
        <TouchableOpacity style={styles.cargarBtn} onPress={cargar} disabled={loading}>
          {loading
            ? <ActivityIndicator color="#fff" size="small" />
            : <AppText style={{ color: '#fff' }}>Cargar inventario</AppText>}
        </TouchableOpacity>
      </View>
      {data && (
        <View style={styles.exportRow}>
          <TouchableOpacity style={styles.exportBtn} onPress={handleXLSX} disabled={exporting}>
            <AppText style={{ color: '#fff' }}>XLSX</AppText>
          </TouchableOpacity>
          <TouchableOpacity style={[styles.exportBtn, { backgroundColor: colors.error }]} onPress={handlePDF} disabled={exporting}>
            <AppText style={{ color: '#fff' }}>PDF</AppText>
          </TouchableOpacity>
        </View>
      )}
      {data && (
        <FlatList
          data={data.ingredientes}
          keyExtractor={(i) => String(i.id_ingrediente)}
          contentContainerStyle={styles.listContent}
          renderItem={({ item }) => {
            const bajo = Number(item.stock_total) < 50;
            return (
              <View style={styles.itemCard}>
                <View style={styles.itemHeader}>
                  <AppText variant="label">{item.nombre}</AppText>
                  <AppText variant="label" color={bajo ? colors.error : colors.success}>
                    {Number(item.stock_total)} {item.unidad}
                  </AppText>
                </View>
                <AppText variant="caption" color={colors.textSecondary}>{item.entradas} entrada(s)</AppText>
              </View>
            );
          }}
          ListEmptyComponent={<AppText style={styles.emptyText} color={colors.textDisabled}>Presiona "Cargar inventario"</AppText>}
        />
      )}
      {toast && <AppToast message={toast.message} variant={toast.variant} />}
    </View>
  );
}

export default function ReportsScreen({ navigation }) {
  const [activeTab, setActiveTab] = useState(0);

  return (
    <AdminShell title="Reportes" navigation={navigation} currentRoute={SCREENS.REPORTS}>
      <View style={styles.tabBar}>
        {TABS.map((tab, i) => (
          <TouchableOpacity
            key={tab}
            style={[styles.tab, activeTab === i && styles.tabActive]}
            onPress={() => setActiveTab(i)}
          >
            <AppText style={[styles.tabText, activeTab === i && styles.tabTextActive]}>
              {tab}
            </AppText>
          </TouchableOpacity>
        ))}
      </View>
      {activeTab === 0 && <TabVentas />}
      {activeTab === 1 && <TabProductos />}
      {activeTab === 2 && <TabInventario />}
    </AdminShell>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  tabBar: {
    flexDirection: 'row',
    backgroundColor: colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  tab: { flex: 1, paddingVertical: spacing.sm, alignItems: 'center' },
  tabActive: { borderBottomWidth: 2, borderBottomColor: colors.primary },
  tabText: { color: colors.textSecondary, fontWeight: '500' },
  tabTextActive: { color: colors.primary },
  filterBar: {
    flexDirection: 'row',
    padding: spacing.md,
    gap: spacing.sm,
    alignItems: 'flex-end',
    backgroundColor: colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  filterField: { flex: 1 },
  filterLabel: { color: colors.textSecondary, marginBottom: 2 },
  filterInput: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: borderRadius.sm,
    padding: spacing.xs,
    backgroundColor: colors.background,
    color: colors.text,
  },
  cargarBtn: {
    backgroundColor: colors.primary,
    borderRadius: borderRadius.sm,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    justifyContent: 'center',
  },
  summaryRow: { flexDirection: 'row', padding: spacing.md, gap: spacing.sm },
  summaryCard: {
    flex: 1,
    backgroundColor: colors.surface,
    borderRadius: borderRadius.md,
    padding: spacing.md,
    ...shadows.sm,
  },
  exportRow: {
    flexDirection: 'row',
    paddingHorizontal: spacing.md,
    paddingBottom: spacing.sm,
    gap: spacing.sm,
  },
  exportBtn: {
    backgroundColor: colors.success,
    borderRadius: borderRadius.sm,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
  },
  listContent: { padding: spacing.md, paddingBottom: 80 },
  itemCard: {
    backgroundColor: colors.surface,
    borderRadius: borderRadius.md,
    padding: spacing.md,
    marginBottom: spacing.sm,
    ...shadows.sm,
  },
  itemHeader: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 2 },
  emptyText: { textAlign: 'center', marginTop: spacing.xl },
});
