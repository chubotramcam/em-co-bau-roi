const express = require('express');
const bodyParser = require('body-parser');
const axios = require('axios');

const app = express().use(bodyParser.json());

const PAGE_ACCESS_TOKEN = process.env.PAGE_ACCESS_TOKEN;
const VERIFY_TOKEN = 'your_verify_token_here'; // Bạn tự đặt token này để xác thực với FB

// Lưu trữ trạng thái game của người chơi (Trong thực tế nên dùng Database như MongoDB/Redis)
const gameState = {};

const ITEMS = [
    { name: 'Nai', icon: '🦌' },
    { name: 'Bầu', icon: '🍐' },
    { name: 'Gà', icon: '🐓' },
    { name: 'Cá', icon: '🐟' },
    { name: 'Cua', icon: '🦀' },
    { name: 'Tôm', icon: '🦐' }
];

// Xử lý xác thực Webhook với Facebook
app.get('/webhook', (req, res) => {
    let mode = req.query['hub.mode'];
    let token = req.query['hub.verify_token'];
    let challenge = req.query['hub.challenge'];

    if (mode && token) {
        if (mode === 'subscribe' && token === VERIFY_TOKEN) {
            console.log('WEBHOOK_VERIFIED');
            res.status(200).send(challenge);
        } else {
            res.sendStatus(403);
        }
    }
});

// Xử lý tin nhắn đến
app.post('/webhook', (req, res) => {
    let body = req.body;

    if (body.object === 'page') {
        body.entry.forEach(entry => {
            let webhook_event = entry.messaging[0];
            let sender_psid = webhook_event.sender.id;

            if (webhook_event.message) {
                handleMessage(sender_psid, webhook_event.message);
            } else if (webhook_event.postback) {
                handlePostback(sender_psid, webhook_event.postback);
            }
        });
        res.status(200).send('EVENT_RECEIVED');
    } else {
        res.sendStatus(404);
    }
});

function handleMessage(sender_psid, received_message) {
    let response;
    const text = received_message.text ? received_message.text.toLowerCase() : "";

    if (!gameState[sender_psid]) {
        gameState[sender_psid] = { balance: 1000, currentBets: [0, 0, 0, 0, 0, 0] };
    }

    if (text === "start" || text === "chơi") {
        sendGameMenu(sender_psid);
    } else {
        response = { "text": `Chào mừng bạn đến với Bầu Cua Tôm Cá! Nhắn "chơi" để bắt đầu. Số dư: ${gameState[sender_psid].balance}$` };
        callSendAPI(sender_psid, response);
    }
}

function handlePostback(sender_psid, received_postback) {
    let payload = received_postback.payload;
    let userGame = gameState[sender_psid];

    if (!userGame) {
        userGame = gameState[sender_psid] = { balance: 1000, currentBets: [0, 0, 0, 0, 0, 0] };
    }

    if (payload.startsWith('BET_')) {
        const itemIdx = parseInt(payload.split('_')[1]);
        const betAmount = 100;

        if (userGame.balance >= betAmount) {
            userGame.balance -= betAmount;
            userGame.currentBets[itemIdx] += betAmount;
            
            sendGameMenu(sender_psid, `Đã đặt 100$ vào ${ITEMS[itemIdx].name}. Cược tổng: ${userGame.currentBets.reduce((a,b)=>a+b, 0)}$.`);
        } else {
            callSendAPI(sender_psid, { "text": "Bạn không đủ tiền!" });
        }
    } else if (payload === 'ROLL') {
        const totalBet = userGame.currentBets.reduce((a, b) => a + b, 0);
        if (totalBet === 0) {
            callSendAPI(sender_psid, { "text": "Vui lòng đặt cược trước khi lắc!" });
            return;
        }
        processRoll(sender_psid);
    } else if (payload === 'RESET') {
        const totalBet = userGame.currentBets.reduce((a, b) => a + b, 0);
        userGame.balance += totalBet;
        userGame.currentBets = [0, 0, 0, 0, 0, 0];
        sendGameMenu(sender_psid, "Đã xóa toàn bộ tiền cược.");
    }
}

function sendGameMenu(sender_psid, statusText = "") {
    const userGame = gameState[sender_psid];
    const betInfo = ITEMS.map((item, idx) => {
        return userGame.currentBets[idx] > 0 ? `${item.name}: ${userGame.currentBets[idx]}$` : null;
    }).filter(x => x).join(', ') || "Chưa cược";

    let response = {
        "attachment": {
            "type": "template",
            "payload": {
                "template_type": "generic",
                "elements": [{
                    "title": "Bầu Cua Tôm Cá",
                    "subtitle": `${statusText}\nSố dư: ${userGame.balance}$\nĐang cược: ${betInfo}`,
                    "buttons": [
                        { "type": "postback", "title": "Bầu 🍐", "payload": "BET_1" },
                        { "type": "postback", "title": "Cua 🦀", "payload": "BET_4" },
                        { "type": "postback", "title": "Lắc 🎲", "payload": "ROLL" }
                    ]
                }, {
                    "title": "Thêm lựa chọn",
                    "subtitle": "Chọn các con vật khác:",
                    "buttons": [
                        { "type": "postback", "title": "Tôm 🦐", "payload": "BET_5" },
                        { "type": "postback", "title": "Cá 🐟", "payload": "BET_3" },
                        { "type": "postback", "title": "Gà 🐓", "payload": "BET_2" }
                    ]
                }, {
                    "title": "Tùy chọn khác",
                    "subtitle": "Hành động khác:",
                    "buttons": [
                        { "type": "postback", "title": "Nai 🦌", "payload": "BET_0" },
                        { "type": "postback", "title": "Xóa cược", "payload": "RESET" }
                    ]
                }]
            }
        }
    };
    callSendAPI(sender_psid, response);
}

function processRoll(sender_psid) {
    const userGame = gameState[sender_psid];
    const results = [
        Math.floor(Math.random() * 6),
        Math.floor(Math.random() * 6),
        Math.floor(Math.random() * 6)
    ];

    const icons = results.map(i => ITEMS[i].icon).join(' ');
    
    let winnings = 0;
    let refund = 0;

    userGame.currentBets.forEach((betAmount, itemIndex) => {
        if (betAmount > 0) {
            const matchCount = results.filter(r => r === itemIndex).length;
            if (matchCount > 0) {
                refund += betAmount;
                winnings += betAmount * matchCount;
            }
        }
    });

    userGame.balance += (refund + winnings);
    userGame.currentBets = [0, 0, 0, 0, 0, 0];

    const resultMsg = winnings > 0 
        ? `Kết quả: ${icons}\nCHÚC MỪNG! Bạn thắng ${winnings}$.\nSố dư mới: ${userGame.balance}$`
        : `Kết quả: ${icons}\nRất tiếc! Bạn đã thua.\nSố dư mới: ${userGame.balance}$`;

    callSendAPI(sender_psid, { "text": resultMsg });
    
    // Đợi 1 chút rồi gửi lại Menu
    setTimeout(() => {
        sendGameMenu(sender_psid, "Bạn muốn chơi tiếp không?");
    }, 2000);
}

function callSendAPI(sender_psid, response) {
    let request_body = {
        "recipient": { "id": sender_psid },
        "message": response
    };

    axios.post(`https://graph.facebook.com/v12.0/me/messages?access_token=${PAGE_ACCESS_TOKEN}`, request_body)
        .then(() => console.log('message sent!'))
        .catch(err => console.error('Unable to send message:' + err));
}

// Xuất app (không bắt buộc với Render nhưng tốt để giữ cấu trúc)
module.exports = app;

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Webhook is listening on port ${PORT}`));
