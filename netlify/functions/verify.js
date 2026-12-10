export const handler = async (event, context) => {
  // آدرس کیف پول شما
  const RECEIVER_WALLET = "TFbApNwRfv4A338uqgCnyyu8spx6xULh7o"; 
  const USDT_CONTRACT = "TR7NHqjeKQxGTCi8q8ZY4pL8otSzgjLj6t"; // آدرس رسمی تتر

  try {
    const { txid } = JSON.parse(event.body);

    // ۱. درخواست به شبکه Tron
    const response = await fetch(`https://api.trongrid.io/walletsolidity/gettransactioninfobyid`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ value: txid })
    });

    const data = await response.json();

    // ۲. بررسی وجود و موفقیت تراکنش
    if (!data.id || !data.receipt || data.receipt.result !== "SUCCESS") {
      return { statusCode: 400, body: JSON.stringify({ success: false, message: "تراکنش یافت نشد یا هنوز تایید نشده است. لطفاً ۱ دقیقه صبر کنید." }) };
    }

    // ۳. پیدا کردن لاگ انتقال USDT
    const transferLog = data.log.find(log => log.address === USDT_CONTRACT);

    if (!transferLog) {
      return { statusCode: 400, body: JSON.stringify({ success: false, message: "این تراکنش مربوط به USDT نیست." }) };
    }

    // ۴. بررسی مقدار (باید ۵ دلار باشد)
    const amount = parseInt(transferLog.data, 16) / 1000000; 

    if (amount === 5) {
      return { statusCode: 200, body: JSON.stringify({ success: true, message: "پرداخت تایید شد!" }) };
    } else {
      return { statusCode: 400, body: JSON.stringify({ success: false, message: "مبلغ واریزی باید دقیقاً ۵ دلار باشد." }) };
    }

  } catch (error) {
    return { statusCode: 500, body: JSON.stringify({ success: false, message: "خطای سرور." }) };
  }
};
