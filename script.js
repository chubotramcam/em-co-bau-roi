const itemList = [
    { name: "Nai", icon: "🦌" },
    { name: "Bầu", icon: "🍐" },
    { name: "Gà", icon: "🐓" },
    { name: "Cá", icon: "🐟" },
    { name: "Cua", icon: "🦀" },
    { name: "Tôm", icon: "🦐" }
];

let balance = 1000;
let bets = [0, 0, 0, 0, 0, 0];
const betUnit = 100;

const balanceEl = document.getElementById('balance');
const betAmountEls = document.querySelectorAll('.bet-amount');
const diceEls = [
    document.getElementById('dice-1'),
    document.getElementById('dice-2'),
    document.getElementById('dice-3')
];
const rollBtn = document.getElementById('roll-btn');
const resetBtn = document.getElementById('reset-bet-btn');
const resultMessage = document.getElementById('result-message');
const betItems = document.querySelectorAll('.bet-item');

function updateUI() {
    balanceEl.textContent = balance;
    betAmountEls.forEach((el, index) => {
        el.textContent = bets[index];
    });
}

betItems.forEach((item, index) => {
    item.addEventListener('click', () => {
        if (balance >= betUnit) {
            bets[index] += betUnit;
            balance -= betUnit;
            updateUI();
        } else {
            alert('Bạn không đủ tiền!');
        }
    });
});

resetBtn.addEventListener('click', () => {
    // Return bets to balance
    bets.forEach((amount, index) => {
        balance += amount;
        bets[index] = 0;
    });
    updateUI();
});

rollBtn.addEventListener('click', () => {
    const totalBet = bets.reduce((a, b) => a + b, 0);
    if (totalBet === 0) {
        alert('Hãy đặt cược trước khi lắc!');
        return;
    }

    rollBtn.disabled = true;
    resultMessage.textContent = "Đang lắc...";

    // Animation feel
    let rollCount = 0;
    const interval = setInterval(() => {
        diceEls.forEach(die => {
            const randomIdx = Math.floor(Math.random() * itemList.length);
            die.textContent = itemList[randomIdx].icon;
        });
        rollCount++;
        if (rollCount > 10) {
            clearInterval(interval);
            finishRoll();
        }
    }, 100);
});

function finishRoll() {
    const results = [];
    for (let i = 0; i < 3; i++) {
        const idx = Math.floor(Math.random() * itemList.length);
        results.push(idx);
        diceEls[i].textContent = itemList[idx].icon;
    }

    let winnings = 0;
    let refund = 0;

    // Logic Bầu Cua:
    // 1. Trả lại tiền cược gốc nếu trúng
    // 2. Thưởng thêm tiền tương ứng số lượng xúc xắc trúng
    
    bets.forEach((betAmount, itemIndex) => {
        if (betAmount > 0) {
            const matchCount = results.filter(r => r === itemIndex).length;
            if (matchCount > 0) {
                refund += betAmount; // Trả lại vốn
                winnings += betAmount * matchCount; // Tiền thắng
            }
        }
    });

    balance += (refund + winnings);
    
    if (winnings > 0) {
        resultMessage.textContent = `Bạn thắng được ${winnings}$!`;
        resultMessage.style.color = "#2ecc71";
    } else {
        resultMessage.textContent = "Rất tiếc, bạn đã thua!";
        resultMessage.style.color = "#e74c3c";
    }

    // Clear bets for next round
    bets = [0, 0, 0, 0, 0, 0];
    updateUI();
    rollBtn.disabled = false;
}

updateUI();
