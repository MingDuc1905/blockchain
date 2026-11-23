import React, { useState } from 'react';
import { useWeb3 } from '../context/Web3Context';
import { shortenAddress } from '../utils/contract';
import { formatVND } from '../utils/taxHelper';
import { sameAddress, TRANG_THAI } from '../utils/invoiceStatus';
import StatusBadge from './StatusBadge';
import InvoiceActions from './InvoiceActions';
import InvoicePrintModal from './InvoicePrintModal';
import { Search, RefreshCw, Printer, ExternalLink, Receipt } from './Icons';
import { CONTRACT_CONFIG } from '../utils/contract';

export default function MyInvoicesTab({ invoices, loading, onRefresh, onSelectInvoice }) {
  const { account, connectWallet } = useWeb3();
  const [filterQuery, setFilterQuery] = useState('');
  const [selectedInvoiceForPrint, setSelectedInvoiceForPrint] = useState(null);

  // Lọc các hóa đơn mà ví đang kết nối là Người Mua
  const myInvoices = invoices.filter((item) => sameAddress(account, item.nguoiMua));

  const filtered = myInvoices.filter((item) => {
    const q = filterQuery.toLowerCase();
    return (
      item.maHoaDon.toLowerCase().includes(q) ||
      item.nguoiBan.toLowerCase().includes(q)
    );
  });

  if (!account) {
    return (
      <div className="bg-white border border-zinc-200 rounded-lg p-12 text-center shadow-sm">
        <div className="w-12 h-12 rounded-full bg-blue-50 text-blue-600 flex items-center justify-center mx-auto mb-4">
          <Receipt className="w-6 h-6" />
        </div>
        <h3 className="text-base font-semibold text-zinc-950">Xem Hóa Đơn Dành Cho Khách Hàng</h3>
        <p className="text-xs text-zinc-600 max-w-md mx-auto mt-1 mb-6 leading-relaxed">
          Vui lòng kết nối ví MetaMask cá nhân để hệ thống tự động lọc và hiển thị danh sách các hóa đơn điện tử được xuất cho ví của bạn.
        </p>
        <button
          onClick={connectWallet}
          className="inline-flex items-center gap-2 h-9 px-4 text-xs font-semibold rounded-md bg-zinc-900 text-white hover:bg-zinc-800 transition-colors shadow-xs cursor-pointer btn-tactile"
        >
          <span>Kết Nối Ví MetaMask</span>
        </button>
      </div>
    );
  }

  return (
    <div className="bg-white border border-zinc-200 rounded-lg shadow-sm overflow-hidden">
      {/* Header */}
      <div className="p-4 sm:p-5 border-b border-zinc-100 flex justify-between items-center flex-wrap gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h3 className="font-semibold text-base text-zinc-950">Hóa Đơn Mua Vào Của Tôi</h3>
            <span className="text-xs font-mono px-2.5 py-0.5 rounded-full bg-blue-50 text-blue-800 border border-blue-200 font-medium">
              Khách Hàng ({shortenAddress(account)})
            </span>
          </div>
          <p className="text-xs text-zinc-600 mt-0.5">
            Quản lý hóa đơn mua hàng, thực hiện quyền Xác nhận hoặc Từ chối kèm lý do on-chain
          </p>
        </div>
        <button
          onClick={onRefresh}
          disabled={loading}
          className="inline-flex items-center gap-1.5 h-8 px-3 text-xs font-medium border border-zinc-300 rounded-md bg-white hover:bg-zinc-50 disabled:opacity-50 transition-colors cursor-pointer btn-tactile shadow-2xs"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin text-zinc-500' : 'text-zinc-600'}`} />
          <span>{loading ? 'Đang Đọc Khối...' : 'Đồng Bộ Hóa Đơn'}</span>
        </button>
      </div>

      {/* Filter */}
      <div className="p-3.5 border-b border-zinc-100 flex justify-between items-center gap-4 flex-wrap">
        <div className="relative flex-1 max-w-sm">
          <Search className="w-3.5 h-3.5 text-zinc-500 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={filterQuery}
            onChange={(e) => setFilterQuery(e.target.value)}
            placeholder="Lọc theo Mã HĐ hoặc ví người bán..."
            className="w-full h-8 pl-9 pr-3 text-xs font-mono border border-zinc-300 rounded-md focus:outline-none focus:ring-1 focus:ring-zinc-950 bg-white text-zinc-900"
          />
        </div>
        <span className="text-xs text-zinc-700 font-mono">
          {loading ? 'Đang đồng bộ...' : `Tìm thấy ${filtered.length} hóa đơn`}
        </span>
      </div>

      {/* Table */}
      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead className="text-zinc-700 border-b border-zinc-200 text-xs font-semibold">
            <tr>
              <th className="py-3 px-4 w-12 text-center">STT</th>
              <th className="py-3 px-4">Mã hóa đơn</th>
              <th className="py-3 px-4">Đơn vị bán</th>
              <th className="py-3 px-4 text-right">Tổng tiền</th>
              <th className="py-3 px-4">Thời điểm xuất</th>
              <th className="py-3 px-4 text-center">Trạng thái</th>
              <th className="py-3 px-4">Ghi chú</th>
              <th className="py-3 px-4 text-center w-64">Thao tác Người Mua</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-zinc-200/70">
            {loading ? (
              [1, 2, 3].map((n) => (
                <tr key={n} className="animate-pulse">
                  <td className="py-4 px-4 text-center"><div className="h-4 w-6 bg-zinc-200 rounded mx-auto" /></td>
                  <td className="py-4 px-4"><div className="h-4 w-28 bg-zinc-200 rounded" /></td>
                  <td className="py-4 px-4"><div className="h-4 w-32 bg-zinc-200 rounded" /></td>
                  <td className="py-4 px-4"><div className="h-4 w-24 bg-zinc-200 rounded ml-auto" /></td>
                  <td className="py-4 px-4"><div className="h-4 w-28 bg-zinc-200 rounded" /></td>
                  <td className="py-4 px-4 text-center"><div className="h-6 w-20 bg-zinc-200 rounded mx-auto" /></td>
                  <td className="py-4 px-4"><div className="h-4 w-24 bg-zinc-200 rounded" /></td>
                  <td className="py-4 px-4 text-center"><div className="h-6 w-32 bg-zinc-200 rounded mx-auto" /></td>
                </tr>
              ))
            ) : filtered.length === 0 ? (
              <tr>
                <td colSpan="8" className="py-12 text-center text-zinc-500">
                  <Receipt className="w-8 h-8 text-zinc-300 mx-auto mb-2" />
                  <p className="font-medium text-zinc-700">Chưa có hóa đơn nào gửi tới ví của bạn</p>
                  <p className="text-xs text-zinc-500 mt-0.5">
                    Hóa đơn xuất cho địa chỉ ví ({shortenAddress(account)}) sẽ xuất hiện tại đây.
                  </p>
                </td>
              </tr>
            ) : (
              filtered.map((item, idx) => {
                const dateObj = new Date(item.thoiGian * 1000);
                const txUrl = item.txHash
                  ? `${CONTRACT_CONFIG.blockExplorerUrl}/tx/${item.txHash}`
                  : `${CONTRACT_CONFIG.blockExplorerUrl}/address/${CONTRACT_CONFIG.address}`;

                return (
                  <tr key={item.maHoaDon} className="hover:bg-zinc-50/80 transition-colors">
                    <td className="py-3 px-4 text-center font-mono text-zinc-500">{idx + 1}</td>
                    <td className="py-3 px-4 font-mono font-semibold text-zinc-950">
                      <button
                        onClick={() => onSelectInvoice(item.maHoaDon)}
                        className="hover:underline text-left text-zinc-950 cursor-pointer"
                      >
                        {item.maHoaDon}
                      </button>
                    </td>
                    <td className="py-3 px-4 font-mono text-zinc-700">
                      <a
                        href={`${CONTRACT_CONFIG.blockExplorerUrl}/address/${item.nguoiBan}`}
                        target="_blank"
                        rel="noreferrer"
                        className="hover:underline inline-flex items-center gap-1"
                      >
                        {shortenAddress(item.nguoiBan)} <ExternalLink className="w-2.5 h-2.5 opacity-60" />
                      </a>
                    </td>
                    <td className="py-3 px-4 text-right font-mono font-semibold text-zinc-950">
                      {formatVND(item.giaTri)}
                    </td>
                    <td className="py-3 px-4 font-mono text-zinc-600 whitespace-nowrap">
                      {dateObj.toLocaleDateString('vi-VN')} {dateObj.toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' })}
                    </td>
                    <td className="py-3 px-4 text-center">
                      <StatusBadge trangThai={item.trangThai} />
                    </td>
                    <td className="py-3 px-4 text-zinc-600 text-xs italic max-w-xs truncate" title={item.ghiChu}>
                      {item.ghiChu || '—'}
                    </td>
                    <td className="py-3 px-4 text-center">
                      <div className="flex items-center justify-center gap-2 flex-wrap">
                        <InvoiceActions invoice={item} onChanged={onRefresh} />
                        <button
                          onClick={() => setSelectedPrintInvoice(item)}
                          className="h-8 px-2.5 text-xs font-medium rounded-md border border-zinc-300 text-zinc-700 hover:bg-zinc-50 transition-colors cursor-pointer inline-flex items-center gap-1"
                          title="In phiếu hóa đơn"
                        >
                          <Printer className="w-3.5 h-3.5 text-zinc-600" />
                          <span>In</span>
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {selectedPrintInvoice && (
        <InvoicePrintModal
          invoice={selectedPrintInvoice}
          onClose={() => setSelectedPrintInvoice(null)}
        />
      )}
    </div>
  );
}
