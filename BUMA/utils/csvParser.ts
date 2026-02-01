
import { SaleRecord } from "../types";

export const parseCSV = (csvText: string): SaleRecord[] => {
  const lines = csvText.split('\n');
  const result: SaleRecord[] = [];
  const headers = lines[0].toLowerCase().split(',').map(h => h.trim());

  // Expected headers: date, product, category, qty, price, total, cost
  const idxDate = headers.findIndex(h => h.includes('date') || h.includes('tanggal'));
  const idxProduct = headers.findIndex(h => h.includes('product') || h.includes('nama') || h.includes('item'));
  const idxCategory = headers.findIndex(h => h.includes('category') || h.includes('kategori'));
  const idxQty = headers.findIndex(h => h.includes('qty') || h.includes('jumlah') || h.includes('quantity'));
  const idxPrice = headers.findIndex(h => h.includes('price') || h.includes('harga_jual') || h.includes('jual'));
  const idxCost = headers.findIndex(h => h.includes('cost') || h.includes('modal') || h.includes('harga_beli') || h.includes('beli'));

  for (let i = 1; i < lines.length; i++) {
    const currentLine = lines[i].split(',');
    if (currentLine.length < 3) continue;

    const qty = parseFloat(currentLine[idxQty]) || 0;
    const price = parseFloat(currentLine[idxPrice]) || 0;
    // If cost is not found, assume a default margin of 30% for analysis purposes
    const cost = idxCost !== -1 ? parseFloat(currentLine[idxCost]) || 0 : price * 0.7;

    result.push({
      date: currentLine[idxDate]?.trim() || '',
      productName: currentLine[idxProduct]?.trim() || 'Unknown',
      category: currentLine[idxCategory]?.trim() || 'General',
      quantity: qty,
      price: price,
      cost: cost,
      total: qty * price
    });
  }

  return result;
};
