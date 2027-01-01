/**
 * Nội dung xin đồng ý xử lý dữ liệu cá nhân cho trang /gui-ho-so.
 * Căn cứ: Luật 91/2025/QH15 và Nghị định 356/2025/NĐ-CP.
 * Sửa nội dung thì đổi CONSENT_VERSION và giữ lại bản cũ (trong git) để chứng minh khách đã đồng ý điều gì.
 */

export const CONSENT_VERSION: string = "2027-01-01";

export const CONSENT_TITLE: string = "Đồng ý cho AMK xử lý dữ liệu cá nhân";

export const CONSENT_INTRO: string =
  "AMK quyết định mục đích và cách xử lý dữ liệu bạn gửi. Hãy đọc kỹ trước khi đồng ý.";

export const CONSENT_POINTS: { heading: string; body: string }[] = [
  {
    heading: "Mục đích",
    body: "Tư vấn du học Hàn Quốc; chuẩn bị, nộp hồ sơ nhập học và visa. Muốn dùng vào việc khác (quảng cáo, đăng tên hoặc ảnh của bạn), AMK phải xin đồng ý riêng.",
  },
  {
    heading: "Dữ liệu được xử lý",
    body: "Thông tin, file bạn gửi: họ tên, ngày sinh, giới tính, ảnh, số điện thoại, email, địa chỉ, tình trạng hôn nhân, số hộ chiếu, CCCD, học vấn, ngoại ngữ, lịch sử đi nước ngoài, thông tin cư trú tại Hàn và thông tin gia đình. Có dữ liệu cá nhân nhạy cảm: ảnh thẻ CCCD; giấy tờ tài chính (sổ tiết kiệm, số dư, giao dịch ngân hàng, thu nhập); thông tin dân tộc, tôn giáo hoặc đời tư nếu giấy tờ có ghi. Để chống dò tìm và lạm dụng, hệ thống ghi thời điểm tra cứu hồ sơ kèm địa chỉ IP đã mã hóa một chiều.",
  },
  {
    heading: "Ai được nhận",
    body: "Nhân viên AMK được phân công; nhà cung cấp dịch vụ lưu trữ và vận hành (Supabase, Vercel, Google Drive/AppSheet); trường tại Hàn Quốc mà bạn đăng ký; cơ quan xét visa, xuất nhập cảnh; cơ quan nhà nước khi pháp luật yêu cầu.",
  },
  {
    heading: "Chuyển dữ liệu ra nước ngoài",
    body: "Dữ liệu được lưu trên máy chủ đám mây đặt ngoài Việt Nam và được gửi sang Hàn Quốc để làm hồ sơ. Bên nhận ở nước ngoài còn xử lý dữ liệu theo pháp luật nước đó.",
  },
  {
    heading: "Thời gian lưu",
    body: "Đến khi xong việc tư vấn, làm hồ sơ hoặc bạn yêu cầu xóa, trừ khi pháp luật buộc lưu lâu hơn. Hệ thống không tự xóa dữ liệu hay file và có lưu lịch sử các lần sửa; việc xóa do nhân viên AMK làm thủ công.",
  },
  {
    heading: "Quyền của bạn",
    body: "Được biết; đồng ý hoặc không, rút lại đồng ý; xem, sửa, xin bản sao, xóa, hạn chế, phản đối xử lý; khiếu nại, tố cáo, khởi kiện, đòi bồi thường, yêu cầu bảo vệ dữ liệu.",
  },
  {
    heading: "Cách thực hiện quyền",
    body: "Nhắn Zalo hoặc gọi 098 447 33 99. Yêu cầu rút đồng ý, hạn chế hoặc xóa nên gửi bằng tin nhắn để có bằng chứng. AMK phản hồi trong 02 ngày làm việc và thực hiện đúng thời hạn luật định (thường từ 10 đến 30 ngày, có thể gia hạn một lần và sẽ báo lý do). Phần nào không thể xóa vì lý do chính đáng, AMK sẽ báo cho bạn. Rút đồng ý không làm mất hiệu lực những việc đã làm trước đó.",
  },
  {
    heading: "Người dưới 18 tuổi",
    body: "Bố mẹ hoặc người giám hộ phải đọc và đồng ý trước khi bạn gửi. Dưới 16 tuổi thì họ là người gửi và thực hiện quyền thay bạn. AMK có thể liên hệ để xác nhận.",
  },
  {
    heading: "Dữ liệu của bố mẹ, người thân",
    body: "Trước khi gửi thông tin, CCCD hay giấy tờ tài chính của người khác, bạn cần cho họ biết nội dung này và được họ đồng ý. Họ có các quyền như bạn đối với dữ liệu của mình.",
  },
  {
    heading: "Nếu không đồng ý",
    body: "Bạn không gửi được hồ sơ qua trang này, và AMK không thể làm những bước cần đến dữ liệu đó. Bạn vẫn có thể liên hệ AMK để được tư vấn chung.",
  },
  {
    heading: "Bảo vệ dữ liệu",
    body: "AMK không mua bán dữ liệu của bạn, chỉ cho người có nhiệm vụ truy cập, áp dụng biện pháp bảo mật và thông báo sự cố theo quy định. Không hệ thống nào an toàn tuyệt đối.",
  },
];

export const CONSENT_CHECK_LABEL: string =
  "Tôi đã đọc và đồng ý cho AMK xử lý dữ liệu của tôi, gồm cả dữ liệu nhạy cảm, và chuyển ra nước ngoài như nội dung trên. Người thân có dữ liệu trong hồ sơ đã đồng ý. Nếu tôi dưới 18 tuổi, bố mẹ hoặc người giám hộ đã đọc và đồng ý.";
