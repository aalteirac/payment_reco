import { v4 as uuidv4 } from 'uuid';
import { writeFileSync } from 'fs';
import { format, subDays, addHours } from 'date-fns';

const merchants = [
  'Stripe Inc', 'PayPal Holdings', 'Square Payments', 'Adyen NV',
  'Worldpay Ltd', 'Checkout.com', 'Braintree', 'Klarna AB',
  'Mollie BV', 'Wise Payments', 'Revolut Business', 'TransferWise'
];

const categories = ['ecommerce', 'subscription', 'marketplace', 'invoice', 'refund', 'transfer'];
const currencies = ['USD', 'EUR', 'GBP'];

function randomAmount(min, max) {
  return parseFloat((Math.random() * (max - min) + min).toFixed(2));
}

function randomDate(daysBack) {
  const base = subDays(new Date('2024-01-15'), Math.floor(Math.random() * daysBack));
  return addHours(base, Math.floor(Math.random() * 24));
}

function generateData() {
  const bankTransactions = [];
  const payments = [];
  const settlements = [];

  for (let i = 0; i < 500; i++) {
    const ref = `TXN-${String(i + 1000).padStart(6, '0')}`;
    const paymentRef = `PAY-${String(i + 2000).padStart(6, '0')}`;
    const amount = randomAmount(10, 50000);
    const currency = currencies[Math.floor(Math.random() * currencies.length)];
    const merchant = merchants[Math.floor(Math.random() * merchants.length)];
    const category = categories[Math.floor(Math.random() * categories.length)];
    const txnDate = randomDate(30);
    const settled = Math.random() > 0.1;

    bankTransactions.push({
      id: uuidv4(),
      reference: ref,
      date: format(txnDate, "yyyy-MM-dd'T'HH:mm:ss"),
      amount,
      currency,
      counterparty: merchant,
      category,
      description: `Payment from ${merchant} - ${category}`,
      status: settled ? 'settled' : 'pending'
    });

    payments.push({
      id: uuidv4(),
      reference: paymentRef,
      bankReference: ref,
      date: format(addHours(txnDate, Math.random() * 2), "yyyy-MM-dd'T'HH:mm:ss"),
      amount,
      currency,
      merchant,
      category,
      status: settled ? 'completed' : 'processing'
    });

    if (settled) {
      settlements.push({
        id: uuidv4(),
        bankTransactionRef: ref,
        paymentRef: paymentRef,
        amount,
        currency,
        settledAt: format(addHours(txnDate, 24 + Math.random() * 48), "yyyy-MM-dd'T'HH:mm:ss"),
        merchant
      });
    }
  }

  for (let i = 0; i < 30; i++) {
    const amount = randomAmount(100, 5000);
    const ref = `TXN-${String(i + 9000).padStart(6, '0')}`;
    const txnDate = randomDate(14);
    const merchant = merchants[Math.floor(Math.random() * merchants.length)];

    bankTransactions.push({
      id: uuidv4(),
      reference: ref,
      date: format(txnDate, "yyyy-MM-dd'T'HH:mm:ss"),
      amount,
      currency: 'USD',
      counterparty: merchant,
      category: 'ecommerce',
      description: `Payment from ${merchant} - ecommerce`,
      status: 'settled'
    });

    payments.push({
      id: uuidv4(),
      reference: `PAY-${String(i + 9000).padStart(6, '0')}`,
      bankReference: ref,
      date: format(addHours(txnDate, Math.random() * 0.5), "yyyy-MM-dd'T'HH:mm:ss"),
      amount,
      currency: 'USD',
      merchant,
      category: 'ecommerce',
      status: 'completed'
    });

    const duplicatePayRef = `PAY-${String(i + 9500).padStart(6, '0')}`;
    payments.push({
      id: uuidv4(),
      reference: duplicatePayRef,
      bankReference: ref,
      date: format(addHours(txnDate, Math.random() * 0.8), "yyyy-MM-dd'T'HH:mm:ss"),
      amount,
      currency: 'USD',
      merchant,
      category: 'ecommerce',
      status: 'completed'
    });
  }

  const bankCsvHeader = 'id,reference,date,amount,currency,counterparty,category,description,status';
  const bankCsvRows = bankTransactions.map(t =>
    `${t.id},${t.reference},${t.date},${t.amount},${t.currency},${t.counterparty},${t.category},"${t.description}",${t.status}`
  );
  writeFileSync('./server/data/bank_transactions.csv', [bankCsvHeader, ...bankCsvRows].join('\n'));

  const payCsvHeader = 'id,reference,bankReference,date,amount,currency,merchant,category,status';
  const payCsvRows = payments.map(p =>
    `${p.id},${p.reference},${p.bankReference},${p.date},${p.amount},${p.currency},${p.merchant},${p.category},${p.status}`
  );
  writeFileSync('./server/data/payments.csv', [payCsvHeader, ...payCsvRows].join('\n'));

  writeFileSync('./server/data/settlements.json', JSON.stringify(settlements, null, 2));

  console.log(`Generated ${bankTransactions.length} bank transactions`);
  console.log(`Generated ${payments.length} payments (including ${30} duplicate-amount entries)`);
  console.log(`Generated ${settlements.length} settlements`);
}

generateData();
