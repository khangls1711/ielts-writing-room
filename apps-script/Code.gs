/**
 * IELTS Writing Room — Google Apps Script
 * 1) doGet: mở trang thi (file index.html trong cùng project).
 * 2) createDoc: khi học viên nộp bài, tạo 1 Google Doc trong Drive của bạn và trả link về trang thi.
 */

// (Tuỳ chọn) ID thư mục Drive để gom bài nộp. Để trống = lưu ở thư mục gốc "Drive của tôi".
// Lấy ID: mở thư mục trên Drive, copy đoạn sau "/folders/" trên thanh địa chỉ.
const FOLDER_ID = '';

// Ai có link Doc thì được làm gì: COMMENT (nhận xét), VIEW (chỉ xem) hoặc EDIT (sửa).
const LINK_PERMISSION = DriveApp.Permission.COMMENT;

const TIMEZONE = 'Asia/Ho_Chi_Minh';

function doGet() {
  return HtmlService.createHtmlOutputFromFile('index')
    .setTitle('IELTS Writing Room')
    .addMetaTag('viewport', 'width=device-width, initial-scale=1')
    .setXFrameOptionsMode(HtmlService.XFrameOptionsMode.ALLOWALL);
}

// Dùng khi trang thi đặt ở nơi khác (Netlify…) và gửi bài bằng POST tới link /exec.
function doPost(e) {
  let out;
  try {
    out = createDoc(JSON.parse(e.postData.contents));
    out.ok = true;
  } catch (err) {
    out = { ok: false, error: String(err && err.message || err) };
  }
  return ContentService.createTextOutput(JSON.stringify(out))
    .setMimeType(ContentService.MimeType.JSON);
}

function createDoc(d) {
  const s = (v, max) => String(v == null ? '' : v).slice(0, max);
  const name = s(d.name, 100).trim() || 'Không tên';
  const code = s(d.code, 60).trim() || '-';
  const tasks = (Array.isArray(d.tasks) ? d.tasks : []).slice(0, 2);
  if (!tasks.length) throw new Error('Không có bài làm để nộp.');

  const stamp = Utilities.formatDate(new Date(), TIMEZONE, 'dd/MM/yyyy HH:mm');
  const doc = DocumentApp.create(`IELTS Writing – ${name} – ${code} – ${stamp}`);
  const body = doc.getBody();
  body.setMarginTop(54).setMarginBottom(54).setMarginLeft(60).setMarginRight(60);

  body.appendParagraph('IELTS Writing – ' + s(d.title, 150))
    .setHeading(DocumentApp.ParagraphHeading.TITLE);

  const info = body.appendTable([
    ['Họ và tên', name],
    ['Mã lớp / SĐT', code],
    ['Nộp lúc', stamp],
    ['Thời gian làm', s(d.used, 10) + ' / ' + s(d.mins, 4) + ' phút' + (d.auto ? ' (hết giờ, tự nộp)' : '')],
  ]);
  for (let r = 0; r < info.getNumRows(); r++) {
    info.getCell(r, 0).setWidth(130).editAsText().setBold(true);
  }

  tasks.forEach(t => {
    const label = s(t.label, 20);
    const words = Number(t.words) || 0, min = Number(t.min) || 0;
    body.appendParagraph(`${label} — ${words} từ` + (min && words < min ? ` (chưa đủ ${min})` : ''))
      .setHeading(DocumentApp.ParagraphHeading.HEADING_1);

    body.appendParagraph('Đề bài').setHeading(DocumentApp.ParagraphHeading.HEADING_3);
    s(t.prompt, 3000).split('\n').forEach(line => {
      if (line.trim()) body.appendParagraph(line).setItalic(true);
    });

    body.appendParagraph('Bài làm').setHeading(DocumentApp.ParagraphHeading.HEADING_3);
    const ans = s(t.answer, 20000).replace(/\r/g, '');
    const paras = ans.split(/\n+/).filter(p => p.trim());
    if (!paras.length) body.appendParagraph('(Không viết bài)').setItalic(true);
    paras.forEach(p => body.appendParagraph(p).setItalic(false).setLineSpacing(1.5).setSpacingAfter(8));
  });

  body.appendPageBreak();
  body.appendParagraph('Nhận xét của giáo viên').setHeading(DocumentApp.ParagraphHeading.HEADING_1);
  const score = body.appendTable([
    ['Tiêu chí', 'Task 1', 'Task 2'],
    ['Task Achievement / Response', '', ''],
    ['Coherence & Cohesion', '', ''],
    ['Lexical Resource', '', ''],
    ['Grammatical Range & Accuracy', '', ''],
    ['Band', '', ''],
  ]);
  score.getRow(0).editAsText().setBold(true);
  body.appendParagraph('Nhận xét chung:');

  // Bỏ đoạn trống mặc định ở đầu tài liệu
  const first = body.getChild(0);
  if (first.getType() === DocumentApp.ElementType.PARAGRAPH && !first.asParagraph().getText()) first.removeFromParent();
  doc.saveAndClose();

  const file = DriveApp.getFileById(doc.getId());
  if (FOLDER_ID) file.moveTo(DriveApp.getFolderById(FOLDER_ID));
  try { file.setSharing(DriveApp.Access.ANYONE_WITH_LINK, LINK_PERMISSION); } catch (e) { /* tài khoản tổ chức có thể chặn chia sẻ công khai */ }

  return { url: doc.getUrl(), id: doc.getId() };
}

// Chạy hàm này một lần trong trình soạn thảo để cấp quyền và thử tạo Doc mẫu.
function testCreateDoc() {
  const r = createDoc({
    title: 'Thử nghiệm', name: 'Học viên thử', code: 'TEST', mins: 60, used: '12:34', auto: false,
    tasks: [
      { label: 'Task 1', prompt: 'Đề Task 1', answer: 'Đoạn một.\nĐoạn hai.', words: 4, min: 150 },
      { label: 'Task 2', prompt: 'Đề Task 2', answer: '', words: 0, min: 250 },
    ],
  });
  Logger.log(r.url);
}
