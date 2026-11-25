# Plan: Thay hardcode Issuer bằng phân quyền người bán on-chain

## Bối cảnh / Lý do
Hiện tại frontend xác định ai là "Issuer" bằng cách so sánh ví đang kết nối với một
hằng số hardcode `ISSUER_ADDRESS` trong `frontend/src/utils/contract.js`. Đây là
thiết kế sai: không mở rộng được cho nhiều doanh nghiệp, và vai trò không nằm
trên chuỗi nên không thể kiểm chứng độc lập. User (chủ dự án) đã yêu cầu sửa
sang cơ chế whitelist người bán ngay trong smart contract.

## Các quyết định đã chốt với user (KHÔNG hỏi lại)
1. **Arbiter**: giữ nguyên 1 địa chỉ cố định như hiện tại
   (`0x91cefCa1e311260fA8aBfC13257572b75b538387`). Không làm multi-arbiter.
2. **Địa chỉ hợp đồng cũ** (`0x3aDc03271FeAb484c84598874aB08DeEec89dEF4`): sau khi
   deploy hợp đồng mới, **thay thế hoàn toàn** mọi tham chiếu (frontend, báo cáo,
   scripts demo) bằng địa chỉ mới. Không giữ song song hai địa chỉ.
3. **[CẬP NHẬT — thay quyết định cũ]** Ví `0xD6B34Fc801a7Cd7ebe4CB20Cc7d3550DCB21553F`
   (owner/deployer của hợp đồng hiện tại) và ví `0x8377282dBAA5b0B0d096F344c7B3Fc0Dea825488`
   (người bán thứ 2 trong Bảng 4.1) là ví của **thành viên khác trong nhóm** —
   user không có private key của 2 ví này. Do đó:
   - **Chủ sở hữu hợp đồng mới (`owner`)** = ví **`CLIENT`** của chính user, lấy
     `CLIENT_PRIVATE_KEY` từ `TH/.env` (địa chỉ ví: `0x87Fa1D5c91a1B798944A395Ff6fdEabfa62b867A`).
     Ví này tự động được cấp quyền phát hành ngay trong constructor (đã sửa sẵn
     trong `contracts/HoaDonDienTu.sol`).
   - **Arbiter**: GIỮ NGUYÊN địa chỉ cũ `0x91cefCa1e311260fA8aBfC13257572b75b538387`
     (chỉ cần địa chỉ để truyền vào constructor, không cần private key của ví
     này để deploy). Lưu ý: vì không có private key của Arbiter, **không demo
     được chức năng `resolveDispute`** trong đợt cập nhật báo cáo này — nếu cần
     minh họa luồng tranh chấp, đó là việc khác, ngoài phạm vi plan này.
   - **Không còn "ví người bán thứ 2"** trong dữ liệu demo mới — tất cả 5 hóa
     đơn demo sẽ phát hành từ **một ví duy nhất: CLIENT**. Mục 7 bên dưới đã
     được cập nhật lại theo quyết định này (không còn yêu cầu dùng 2 ví người
     bán khác nhau).
4. **Không cập nhật slide** (`LT/slides/TaxChain_Blockchain_Slide.pptx`) trong
   phạm vi plan này — user nói rõ "ko cần cái slide".
5. **Báo cáo Word**: cập nhật nội dung để phản ánh tính năng mới, nhưng
   **không được ghi chữ "v2"** hay "phiên bản 2" ở bất kỳ đâu trong báo cáo —
   trình bày tự nhiên như một phần vốn có của hệ thống, chỉ thêm thông tin.
6. **Không làm trang quản trị (admin UI) riêng trên web** để cấp/thu hồi quyền —
   việc cấp quyền cho ví mới sẽ làm qua script (xem bước 3.4). Đây là quyết định
   để tránh phình phạm vi ngoài yêu cầu; nếu user muốn UI sau này thì làm task
   riêng.
7. **[CẬP NHẬT]** Dữ liệu demo 5 hóa đơn phát hành lại trên hợp đồng mới phải
   **tái sử dụng đúng mã hóa đơn, người mua, giá trị** như Bảng 4.1 hiện tại
   của báo cáo (HD-2026-006, HD-2026-001, HD-2026-007, HD-2026-008,
   HD-2026-009 với cùng `nguoiMua`/`giaTri`) để báo cáo chỉ cần đổi
   tx hash/block/timestamp, không phải viết lại toàn bộ diễn giải. Lý do kỹ
   thuật: mỗi hợp đồng có mapping `daTonTai` độc lập nên các mã này **không bị
   coi là trùng** trên hợp đồng mới dù đã dùng trên hợp đồng cũ. **Khác với
   bản trước**: cả 5 hóa đơn phát hành từ **cùng một ví CLIENT** (không còn 2
   ví người bán khác nhau) — khi viết báo cáo mục 4.4.1, sửa câu diễn giải
   "do hai ví người bán khác nhau phát hành" thành "do cùng một ví người bán
   đã được cấp phép phát hành" cho khớp thực tế mới.
8. **Không bịa log/kết quả** — AGENTS.md mục 1.4: mọi số liệu trong báo cáo (tx
   hash, gas, block, revert reason) phải lấy từ giao dịch thật đã thực thi.

## Trạng thái hiện tại (ĐÃ LÀM)
- [x] `contracts/HoaDonDienTu.sol` đã được sửa (xong, đã lưu trên đĩa):
  - Thêm `mapping(address => bool) public nguoiBanDuocPhep;`
  - Thêm event `QuyenNguoiBanThayDoi(address indexed vi, bool duocPhep)`
  - Constructor tự cấp quyền cho `msg.sender` (chủ sở hữu/deployer) khi khởi tạo
  - Thêm hàm `capPhepNguoiBan(address _vi) public chiOwner`
  - Thêm hàm `thuHoiPhepNguoiBan(address _vi) public chiOwner`
  - Thêm `require(nguoiBanDuocPhep[msg.sender], "Loi: Vi nay chua duoc cap phep phat hanh hoa don!")`
    làm điều kiện **đầu tiên** trong `phatHanhHoaDon` (trước cả check mã rỗng)
  - Cập nhật comment đầu file mô tả thêm cơ chế phân quyền (không ghi "v2" gì thêm
    ngoài những gì đã có sẵn — comment "PHIÊN BẢN 2" vốn đã tồn tại trong file
    gốc, đó là lịch sử lúc thêm dispute/arbiter, không phải thứ mới thêm lần này;
    giữ nguyên, không cần xóa)

File hiện tại đã có đủ các thành phần trên — agent tiếp theo cần `Read` lại
`contracts/HoaDonDienTu.sol` để xác nhận trước khi làm bước tiếp, không cần
sửa lại bước này nữa trừ khi phát hiện lỗi biên dịch.

## Các bước còn lại (CHƯA LÀM — agent tiếp theo thực hiện tuần tự)

### Bước 1: Biên dịch + chạy test hiện có, thêm test case mới
```powershell
cd "C:\học\block chain"
npm run compile
npm test
```
- Đảm bảo không có lỗi biên dịch, mọi test cũ trong `test/HoaDonDienTu.test.js`
  (385 dòng) vẫn pass. Vì `phatHanhHoaDon` giờ có thêm require đầu tiên, các
  test cũ gọi hàm này trực tiếp từ tài khoản test **sẽ fail** nếu tài khoản đó
  chưa được cấp quyền — cần rà soát từng `it(...)` gọi `phatHanhHoaDon` và:
  - Nếu test dùng tài khoản là `deployer`/`owner` (tài khoản đầu tiên trong
    `ethers.getSigners()`): không cần sửa gì vì constructor đã tự cấp quyền.
  - Nếu test cố tình dùng tài khoản khác (vd. account[1], account[2]) để gọi
    `phatHanhHoaDon`: phải gọi `contract.connect(owner).capPhepNguoiBan(account[1].address)`
    trước đó trong `beforeEach`/test, trừ khi mục đích của test đó chính là để
    kiểm tra access-control (trường hợp này giữ nguyên, chỉ cập nhật expect
    revert message thành chuỗi phân quyền nếu cần).
- Thêm các test case mới vào cuối file (dùng đúng style `describe`/`it` đã có):
  1. `"revert neu vi chua duoc cap phep goi phatHanhHoaDon"` — dùng 1 signer
     chưa từng được cấp quyền, kỳ vọng revert với message
     `"Loi: Vi nay chua duoc cap phep phat hanh hoa don!"`.
  2. `"owner cap phep thanh cong, vi do phat hanh duoc sau khi cap"` — gọi
     `capPhepNguoiBan`, sau đó gọi `phatHanhHoaDon` từ ví đó, kỳ vọng thành công
     và có `QuyenNguoiBanThayDoi(vi, true)` event.
  3. `"khong phai owner thi khong duoc goi capPhepNguoiBan/thuHoiPhepNguoiBan"` —
     kỳ vọng revert với message của modifier `chiOwner`
     (`"Loi: Chi chu so huu hop dong moi duoc thuc hien!"`).
  4. `"thuHoiPhepNguoiBan lam vi do khong con phat hanh duoc nua"` — cấp quyền,
     thu hồi, gọi lại `phatHanhHoaDon` kỳ vọng revert.
- Chạy lại `npm test`, xác nhận toàn bộ pass trước khi sang bước 2.

### Bước 2: Deploy lại hợp đồng lên Sepolia bằng ví CLIENT

**[CẬP NHẬT]** Owner mới = ví **CLIENT** của chính user, key đã có sẵn trong
`TH/.env` (biến `CLIENT_PRIVATE_KEY`, địa chỉ `0x87Fa1D5c91a1B798944A395Ff6fdEabfa62b867A`).
`SEPOLIA_RPC_URL` cũng lấy từ `TH/.env` (biến đã có sẵn ở đó).

Agent được phép tạo file `C:\học\block chain\.env` bằng cách **copy giá trị
giữa 2 file cục bộ trên máy user, không in/hiển thị private key ra chat hay
log**. Đây là thao tác nội bộ trên máy user (không gửi lên dịch vụ ngoài), nên
không vi phạm quy tắc an toàn — chỉ cần đảm bảo nội dung private key không
xuất hiện trong bất kỳ output nào hiển thị cho user.

Cách làm (PowerShell, chạy nội bộ, không echo giá trị nhạy cảm ra terminal):
```powershell
cd "C:\học\block chain"
$th = Get-Content "TH\.env" -Raw
$clientKey = [regex]::Match($th, 'CLIENT_PRIVATE_KEY=(\S+)').Groups[1].Value
$rpcUrl    = [regex]::Match($th, 'SEPOLIA_RPC_URL=(\S+)').Groups[1].Value
@"
SEPOLIA_RPC_URL=$rpcUrl
PRIVATE_KEY=$clientKey
ARBITER_ADDRESS=0x91cefCa1e311260fA8aBfC13257572b75b538387
"@ | Set-Content ".env" -NoNewline
```
Nếu user đã có `ETHERSCAN_API_KEY` cũ dùng để verify hợp đồng trước (hỏi user
nếu cần, không tự bịa), thêm dòng `ETHERSCAN_API_KEY=...` vào cuối file `.env`
tương tự (`npm run verify:sepolia` cần biến này; nếu không có, hỏi user trước
khi bỏ qua bước verify).

Sau khi tạo `.env`, chạy:
```powershell
cd "C:\học\block chain"
npm run deploy:sepolia
```
Kết quả tự động ghi vào `deployments/sepolia.json` (địa chỉ mới, tx hash, block).

Sau deploy, chạy tiếp để đối chiếu bytecode và verify source công khai:
```powershell
npm run check:bytecode
npm run verify:sepolia
```

Ghi lại địa chỉ hợp đồng mới ra để dùng cho các bước sau (gọi là `ĐỊA_CHỈ_MỚI`
trong phần còn lại của plan này).

### Bước 3: Đồng bộ cấu hình + dữ liệu demo

**3.1 — Đồng bộ ABI + địa chỉ vào frontend:**
```powershell
node scripts/sync_config.js
```
Script này tự đọc `artifacts/` và `deployments/sepolia.json`, ghi đè
`frontend/src/utils/contract.js` (và `app/contract_info.js`, `app/index.html`
nếu còn tồn tại — kiểm tra trước, các file này có thể đã bị xoá theo dọn dẹp
repo trước đó, xem commit `a6aa0da`). Nếu các file `app/*` không còn tồn tại,
bỏ qua, không lỗi.

**3.2 — Kiểm tra lại `frontend/src/utils/contract.js` sau khi sync:**
- Xác nhận `CONTRACT_CONFIG.address` = địa chỉ mới.
- Xác nhận `CONTRACT_CONFIG.deployBlock` = block mới.
- Xác nhận ABI có đủ các hàm mới: `nguoiBanDuocPhep`, `capPhepNguoiBan`,
  `thuHoiPhepNguoiBan`, event `QuyenNguoiBanThayDoi`.
- **Xoá dòng `export const ISSUER_ADDRESS = "...";`** — không còn dùng nữa
  (xem bước 4).

**3.3 — Phát hành lại 5 hóa đơn demo thật lên hợp đồng mới:**
**[CẬP NHẬT]** Cả 5 hóa đơn phát hành từ **cùng 1 ví: CLIENT (owner)** —
không còn "ví người bán thứ 2" vì user không có key của ví
`0x8377282dBAA5b0B0d096F344c7B3Fc0Dea825488` cũ. Dùng
`scripts/issue_invoice_sepolia.py` / `scripts/sepolia_invoice.py` (chỉnh tham
số mã/người mua/giá trị cho khớp đúng 5 bộ dữ liệu hiện có trong báo cáo,
Bảng 4.1), tất cả gọi từ ví CLIENT:
| Mã hóa đơn | Người mua | Giá trị (VNĐ) |
|---|---|---|
| HD-2026-006 | 0x70997970C51812dc3A010C7d01b50e0d17dc79C8 | 55.000.000 |
| HD-2026-001 | 0x70997970C51812dc3A010C7d01b50e0d17dc79C8 | 55.000.000 |
| HD-2026-007 | 0x56855F0680BF86ED81056F575FB00A40B23D8B76 (ví FREELANCER trong TH/.env — vẫn hợp lệ làm người mua vì vai trò người mua không cần cấp phép) | 54.000.000 |
| HD-2026-008 | 0x70997970C51812dc3A010C7d01b50e0d17dc79C8 | 54.000.000 |
| HD-2026-009 | 0x70997970C51812dc3A010C7d01b50e0d17dc79C8 | 54.000.000 |

Khi viết lại mục 4.4.1 của báo cáo (Bước 5 bên dưới), đổi câu diễn giải "do
hai ví người bán khác nhau phát hành" thành "do cùng một ví người bán (đã
được hợp đồng cấp phép) phát hành" — không bịa lại dữ liệu 2 ví như bản cũ.

**3.4 — Thử nghiệm thật cơ chế chặn ví chưa cấp phép (bằng chứng cho báo cáo):**
Dùng ví **ARBITER_TH** trong `TH/.env` (`0x81767a38b2781558f685f1fB01Df98512085E4D1`
— ví này chưa được cấp quyền trên hợp đồng mới) gọi thử `phatHanhHoaDon` qua
web3.py (giống cách `scripts/duplicate_invoice_sepolia.py` đã làm cho kịch
bản trùng mã) — ghi lại revert reason thật
(`"Loi: Vi nay chua duoc cap phep phat hanh hoa don!"`) để đưa vào báo cáo như
bằng chứng xử lý mối đe dọa "Chiếm mã hóa đơn / phát hành rác" (Bảng 3.4). Ví
này chỉ cần có một ít Sepolia ETH để trả gas cho giao dịch thất bại (revert
vẫn tốn gas); nếu không đủ ETH, dùng `eth_call` (không tốn gas) như cách báo
cáo cũ đã làm ở mục 4.4.3, miễn là ghi đúng sự thật đã chạy bằng cách nào.

### Bước 4: Sửa Frontend bỏ hardcode Issuer

**4.1 — `frontend/src/context/Web3Context.jsx`:**
- Thêm state mới: `const [isAuthorizedSeller, setIsAuthorizedSeller] = useState(false);`
- Trong `connectWallet()`, sau khi có `activeAccount` và tạo `contract` (dòng
  ~106), gọi thêm:
  ```js
  const authorized = await contract.nguoiBanDuocPhep(activeAccount).catch(() => false);
  setIsAuthorizedSeller(authorized);
  ```
- Trong `disconnectWallet()`, reset `setIsAuthorizedSeller(false)`.
- Expose `isAuthorizedSeller` trong giá trị `Provider` (thêm vào object ở
  cuối file, cạnh `arbiter`).

**4.2 — `frontend/src/App.jsx`:**
- Xoá import `ISSUER_ADDRESS` khỏi dòng 4.
- Lấy thêm `isAuthorizedSeller` từ `useWeb3()` ở dòng 20.
- Thay dòng 102 `const isIssuer = sameAddress(account, ISSUER_ADDRESS);` thành
  `const isIssuer = isAuthorizedSeller;`
- Giữ nguyên dòng 103-104 (`isArbiter`, `isCustomer`) không đổi logic.
- Cập nhật dependency array ở dòng 123 (`[account, arbiter]`) thêm
  `isAuthorizedSeller` nếu cần re-run effect khi quyền thay đổi:
  `[account, arbiter, isAuthorizedSeller]`.

**4.3 — `frontend/src/components/AppSidebar.jsx`:**
- Áp dụng đúng thay đổi tương tự App.jsx: xoá import `ISSUER_ADDRESS`, lấy
  `isAuthorizedSeller` từ `useWeb3()`, thay dòng 22
  `const isIssuer = sameAddress(account, ISSUER_ADDRESS);` → `const isIssuer = isAuthorizedSeller;`.
- Nhãn vai trò ở dòng 60 (`'Doanh Nghiệp (Issuer)'`) giữ nguyên text, không
  cần đổi.

**4.4 — Kiểm thử UI thủ công (bắt buộc theo quy tắc chung, không bỏ qua):**
- Build & chạy dev server (`npm run dev` trong `frontend/`), dùng Claude
  Browser hoặc Claude in Chrome:
  - Kết nối ví CLIENT (`0x87Fa1D5c...867A`, owner) → kỳ vọng thấy vai trò Issuer.
  - Kết nối ví FREELANCER hoặc ARBITER_TH (chưa cấp quyền) → kỳ vọng thấy vai
    trò Customer (đúng hành vi hiện tại, không đổi).
- Build production (`npm run build`) đảm bảo không lỗi, rồi mới commit.

### Bước 5: Cập nhật báo cáo Word (`LT/tài liệu/De_Tai_4_blockchain.docx`)
Dùng skill `docx` (unpack → sửa `word/document.xml` → repack), **không dùng**
`scripts/update_docs_contract.py` trực tiếp vì script đó chỉ thay địa chỉ/ví cũ
sang bản trước (`0xce2A4698...` → `0x3aDc0327...`), không đủ cho lần cập nhật
này — nhưng có thể dùng làm *mẫu tham khảo* để viết một script thay thế tương
tự với cặp địa chỉ (ĐỊA_CHỈ_CŨ=`0x3aDc03271FeAb484c84598874aB08DeEec89dEF4`) →
(ĐỊA_CHỈ_MỚI từ bước 2), áp dụng cho mọi paragraph + table cell.

Nội dung cần sửa (không ghi chữ "v2"/"phiên bản 2" ở đâu cả):
1. **Bảng 3.1 (Tác nhân, chức năng sử dụng và quyền hạn):** dòng "Doanh nghiệp
   bán hàng" — cột "Quyền hạn" sửa từ "Ghi dữ liệu. Mọi ví đều gọi được hàm
   phát hành, chưa giới hạn theo danh sách người bán" thành "Ghi dữ liệu. Chỉ
   các ví đã được chủ sở hữu hợp đồng cấp phép (`nguoiBanDuocPhep`) mới gọi
   được hàm phát hành."
2. **Bảng 3.4 (Mối đe dọa và biện pháp ứng phó):** dòng "Chiếm mã hóa đơn" —
   cột "Biện pháp hiện có" sửa từ "Chưa có" thành mô tả cơ chế whitelist mới;
   cột "Đề xuất bổ sung" có thể để lại gợi ý nâng cấp thêm (vd. multi-sig cấp
   quyền) hoặc xoá nếu không còn phù hợp.
3. **Mục 4.2.1 (Mã nguồn Smart Contract):** cập nhật đoạn code trích dẫn thêm
   các phần `nguoiBanDuocPhep`, `capPhepNguoiBan`, `thuHoiPhepNguoiBan`, và dòng
   `require` phân quyền trong `phatHanhHoaDon` — lấy nguyên văn từ
   `contracts/HoaDonDienTu.sol` đã sửa (không gõ lại tay, copy đúng).
4. **Mục 4.3 (Quy trình triển khai):** cập nhật Bước 4 (địa chỉ hợp đồng +
   ví deploy — vẫn là `0xD6B34Fc8...` nên không đổi ví, chỉ đổi địa chỉ hợp
   đồng + ngày deploy mới), thêm 1 bước mới mô tả việc cấp quyền cho ví người
   bán thứ hai (dẫn tx hash thật từ bước 3.3).
5. **Bảng 4.1:** cập nhật timestamp mới (giữ nguyên mã/người mua/giá trị theo
   bước 3.3).
6. **Bảng 4.2:** cập nhật toàn bộ tx hash/block/gas/phí bằng số liệu thật từ
   giao dịch mới (bước 3.3), **không copy số cũ**.
7. **Mục 4.4.3 / Bảng 3.9 (kịch bản kiểm thử):** thêm kết quả thật của bước 3.4
   (ví chưa cấp phép bị revert) như một bằng chứng bổ sung, song song với kịch
   bản chặn trùng mã đã có.
8. **Bảng 4.3 (Đối chiếu yêu cầu đề tài):** thêm 1 dòng mới "Giới hạn danh sách
   người phát hành hóa đơn" → "Đạt" (dẫn chứng bước 3.3/3.4), vì đây là hạn chế
   đã nêu ở phiên bản báo cáo trước giờ đã được xử lý.
9. Rà soát toàn văn bản bằng cách tìm chuỗi địa chỉ hợp đồng cũ
   (`0x3aDc03271FeAb484c84598874aB08DeEec89dEF4` và các dạng rút gọn
   `0x3aDc0327...dEF4` / `0x3aDc0327…dEF4`) để đảm bảo thay hết, không sót.

Sau khi sửa xong: render thử PDF để kiểm tra định dạng không bị vỡ (font Times
New Roman 13pt, đúng theo AGENTS.md mục 3), theo hướng dẫn trong skill `docx`
(mục "Verify the output").

### Bước 6: Dọn dẹp cuối
- Chạy lại `npm test` lần cuối sau mọi thay đổi.
- `git status` kiểm tra không có file `.env` hay private key nào bị add nhầm
  vào staging trước khi commit.
- KHÔNG tự ý commit/push — chờ user xác nhận riêng theo đúng kỷ luật ở AGENTS.md
  mục 1.1/1.2.

### Bước 7 — [MỚI] Hoàn thiện các việc còn tồn đọng sau khi Bước 2-6 đã chạy xong

Bước 2-6 đã chạy xong 1 lần (hợp đồng mới `0xd06008c1a513045b74E2cB7efBf998E6D6C8955e`,
5 hóa đơn demo thật, 39 test pass, báo cáo Word đã cập nhật số liệu/bảng biểu).
Đã tự kiểm tra độc lập (RPC, git status, docx text) — số liệu/bảng đúng thật.
Tuy nhiên còn các việc sau **chưa xong, cần làm tiếp**:

**7.1 — Verify source code hợp đồng mới trên Etherscan**
`npm run verify:sepolia` chưa chạy được vì thiếu `ETHERSCAN_API_KEY` trong `.env`.
Hỏi user xem có key cũ đã dùng để verify hợp đồng trước (`0x3aDc0327...`) không;
nếu có, thêm `ETHERSCAN_API_KEY=...` vào `.env` rồi chạy lại. Nếu user không có
key, không tự bịa — báo lại cho user và dừng ở bước này (không được coi phần
"đã verify trên Etherscan" trong báo cáo là Đạt nếu bước này chưa thực hiện
được — kiểm tra lại Bảng 4.3 hoặc câu tương ứng trong báo cáo, đừng để trạng
thái không khớp thực tế).

**7.2 — Kiểm thử UI thật trên trình duyệt**
Dùng `npm run dev` trong `frontend/` + Claude Browser (hoặc Claude in Chrome) để
kết nối MetaMask thật và xác nhận:
- Ví CLIENT (`0x87Fa1D5c...867A`) → hiển thị vai trò Issuer.
- Ví FREELANCER hoặc ARBITER_TH (chưa cấp quyền) → hiển thị vai trò Customer.
- Thử phát hành 1 hóa đơn test từ giao diện bằng ví CLIENT, xác nhận không lỗi.
Nếu môi trường sandbox không kết nối được Chrome debug port như lần trước, báo
lại cho user để họ tự test tay, kèm hướng dẫn cụ thể các bước cần họ làm.

**7.3 — [QUAN TRỌNG] Chụp lại ảnh minh họa trong báo cáo Word — ẢNH ĐANG CŨ, MÂU THUẪN VỚI BẢNG SỐ LIỆU ĐÃ CẬP NHẬT**
Đã tự mở từng ảnh nhúng trong `De_Tai_4_blockchain.docx` (`word/media/image*.png`)
để kiểm tra bằng mắt và phát hiện:
- **Hình 4.1** (Dashboard TaxChain) — vẫn là ảnh chụp từ RẤT LÂU, hiện hợp đồng
  `0xce2A4698...B9C` (bản gốc đầu tiên, cũ hơn cả `0x3aDc0327` chứ chưa nói tới
  hợp đồng mới nhất), ví người bán `0x8377...5488`, 5 hóa đơn cũ với timestamp
  19/10-14/11/2026.
- **Hình 4.3** (giao dịch Etherscan) — vẫn hiện `To: 0xce2A4698...AF66B9C`,
  `From: 0x8377282d...825488`, tx hash cũ hoàn toàn khác với 5 tx hash mới đã
  đưa vào Bảng 4.2.
- Hình 4.2, 4.4, 4.5 nhiều khả năng cũng cũ tương tự — PHẢI kiểm tra lại từng
  cái bằng cách mở ảnh ra xem (không suy đoán), đối chiếu với dữ liệu mới.
- Hình 3.1-3.4 (sơ đồ minh họa, không phải screenshot) không cần chụp lại, chỉ
  cần kiểm tra nội dung text trong sơ đồ có còn đúng logic không — **lưu ý
  Hình 3.4 (lưu đồ xử lý `phatHanhHoaDon`) hiện CHƯA có bước kiểm tra
  `nguoiBanDuocPhep[msg.sender]`** (bước mới luôn phải chạy ĐẦU TIÊN, trước cả
  bước kiểm tra mã rỗng) — cần vẽ lại sơ đồ này thêm bước đó ở đầu luồng.

Việc cần làm:
1. Triển khai frontend với contract mới lên môi trường có thể chụp ảnh được
   (chạy `npm run dev` local là đủ, không bắt buộc phải deploy Vercel thật).
2. Dùng Claude Browser chụp lại đúng các màn hình tương ứng Hình 4.1, 4.2 (cảnh
   báo trùng mã — dùng 1 mã đã phát hành, vd. HD-2026-006, thử nhập lại), 4.3,
   4.4 (log sự kiện của 1 tx thật, vd. `0xf0183b1c...` của HD-2026-009), 4.5 nếu
   còn áp dụng được (kiểm tra xem kịch bản "Redeem Delegations" có còn xảy ra
   với dữ liệu mới không — nếu không còn, bỏ Hình 4.5 và sửa đoạn văn liên quan
   ở mục 4.4.4 cho khớp, không giữ lại nội dung không còn đúng).
3. Vẽ lại Hình 3.4 (hoặc dùng `scripts/Tao_Hinh_*.bat` nếu có kịch bản tạo sẵn —
   kiểm tra `scripts/Tao_Hinh_4_1_Kiem_Thu_Terminal.bat`,
   `Tao_Hinh_4_2_Sepolia_Etherscan.bat`, `Tao_Tat_Ca_4_Hinh.bat` xem có tái sử
   dụng được để tạo ảnh mới không, tránh làm thủ công từ đầu).
4. Thay ảnh mới vào đúng vị trí trong `word/media/imageN.png` tương ứng (giữ
   nguyên kích thước/tỉ lệ ảnh cũ để không vỡ layout trang), dùng quy trình
   unpack → thay file ảnh → repack của skill `docx`.
5. Render thử PDF (`soffice.py --headless --convert-to pdf`, `pdftoppm`) để
   xem lại toàn bộ 2 trang chứa Hình 4.1-4.5 bằng mắt, xác nhận ảnh mới hiển
   thị đúng, không vỡ layout, không còn ảnh nào hiện địa chỉ/ví/tx cũ.

Sau khi xong Bước 7, chạy lại toàn bộ kiểm tra ở Bước 6 (test, git status) và
báo cáo lại đầy đủ cho user kiểm tra độc lập, giống các lần trước — không tự
ý commit/push.

### Bước 8 — [MỚI] Sửa nốt 1 chỗ còn sót sau khi user tự kiểm tra Bước 7

Đã verify ảnh + tx hash của Bước 7, đều đúng thật, không bịa. Nhưng còn sót:
- Mục 3.1.3 (đặc tả UC01, Bảng 3.2, cột "Luồng chính") vẫn ghi
  **"(3) Hợp đồng kiểm tra bốn điều kiện hợp lệ của dữ liệu."** — trong khi
  Hình 3.4 đã sửa đúng thành **"năm điều kiện"** (thêm bước kiểm tra quyền
  `nguoiBanDuocPhep[msg.sender]`). Hai chỗ đang không khớp nhau.
- Sửa: đổi "bốn điều kiện" → "năm điều kiện" tại đúng câu đó, rà soát toàn văn
  bản 1 lần nữa xem còn chỗ nào khác nhắc "bốn điều kiện"/"4 điều kiện" liên
  quan đến `phatHanhHoaDon` mà chưa cập nhật không (dùng tìm kiếm toàn văn,
  không chỉ sửa đúng 1 câu rồi dừng).
- (7.1) `ETHERSCAN_API_KEY`: ĐÃ XÁC NHẬN user không có key (không có trong
  `TH/.env` lẫn `.env`). **Bỏ qua hẳn bước `verify:sepolia`** — không chặn các
  bước sau. Giữ nguyên bằng chứng "đối chiếu bytecode khớp tuyệt đối" (đã có
  từ `npm run check:bytecode`) làm căn cứ, không ghi "đã verify trên Etherscan"
  trong báo cáo nếu bước Verify & Publish chưa thực sự chạy.

### Bước 9 — [MỚI] Commit & Push để Vercel tự động deploy

User đã xác nhận rõ ràng: "ok đưa prompt commit push để update vercel luôn".
Đây là lệnh được phép push (remote: `origin` → `https://github.com/MingDuc1905/blockchain.git`,
branch hiện tại: `main`).

1. `git status -s` lần cuối — xác nhận lại KHÔNG có `.env` hay bất kỳ file chứa
   private key nào trong danh sách thay đổi (đã kiểm tra nhiều lần trước đó,
   `.env` nằm trong `.gitignore`, nhưng vẫn phải tự kiểm tra lại ngay trước khi
   add, theo đúng kỷ luật "Git Safety Protocol").
2. `git add` CHỈ các file liên quan đến thay đổi của plan này (liệt kê rõ theo
   tên file, KHÔNG dùng `git add -A`/`git add .`):
   - `contracts/HoaDonDienTu.sol`
   - `deployments/sepolia.json`
   - `frontend/src/App.jsx`
   - `frontend/src/components/AppSidebar.jsx`
   - `frontend/src/context/Web3Context.jsx`
   - `frontend/src/utils/contract.js`
   - `package-lock.json`
   - `test/HoaDonDienTu.test.js`
   - `plan/` (file plan này, để lưu lại lịch sử quyết định)
   **[CẬP NHẬT] User yêu cầu bỏ các file trong `scripts/` ra khỏi commit này**
   (`scripts/demo_hoadon.py`, `scripts/sepolia_invoice.py`, `scripts/sync_config.js`,
   `scripts/tao_anh_bao_cao.py`, `scripts/xuat_hinh_don_le.py`) — các file này
   VẪN đang bị sửa trên working tree (dùng để phát hành demo/tạo ảnh báo cáo)
   nhưng KHÔNG đưa vào lần commit/push này. Không tự ý stash hay revert chúng —
   chỉ đơn giản không `git add` các file này, để nguyên ở trạng thái "Modified"
   chưa staged.
   (Báo cáo Word/PDF trong `LT/tài liệu/` đang bị `.gitignore` chặn — `*.docx`,
   `*.pdf` — đây là chủ đích có từ trước, KHÔNG gỡ `.gitignore` để add chúng
   trừ khi user yêu cầu riêng.)
3. Viết commit message ngắn gọn, tiếng Việt, nêu đúng "vì sao" (theo đúng
   convention repo — xem `git log` gần nhất để bắt chước giọng văn), ví dụ ý:
   "Thay cơ chế hardcode ISSUER_ADDRESS bằng whitelist người bán on-chain
   (nguoiBanDuocPhep), deploy lại hợp đồng, cập nhật báo cáo." Kết thúc message
   bằng dòng attribution `Co-Authored-By: Claude Sonnet 5 <noreply@anthropic.com>`
   theo đúng quy định của hệ thống.
4. `git push origin main`.
5. Sau khi push, Vercel sẽ tự động build & deploy theo commit mới (không cần
   thao tác gì thêm trên Vercel dashboard, trừ khi trước đó domain tuỳ chỉnh
   `hoadondientu-blockchain.vercel.app` vẫn đang trỏ sai project — nếu user có
   nhắc lại vấn đề đó, xử lý riêng, không thuộc phạm vi plan này).
6. Báo lại cho user: commit hash, link GitHub, và nhắc user tự vào Vercel
   dashboard xác nhận deployment mới chạy "Ready/Production" (agent không có
   quyền truy cập Vercel dashboard của user để tự kiểm tra).

## Việc KHÔNG làm trong phạm vi plan này (đã chốt, không tự ý mở rộng)
- Không cập nhật slide PowerPoint.
- Không làm multi-arbiter.
- Không làm trang quản trị (admin UI) cấp quyền trên web.
- Không đổi ví owner/arbiter.
- Không ghi chữ "v2"/"phiên bản 2" vào báo cáo.
