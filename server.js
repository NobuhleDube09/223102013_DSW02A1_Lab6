const express = require('express');
const fs = require('fs');
const bodyParser = require('body-parser');

const app = express();
const PORT = 3000;

app.use(bodyParser.urlencoded({ extended: true }));
app.use(express.static('.'));

function validateName(name) {
    if (!name || name.trim() === '') return false;
    return !/^\d+$/.test(name);
}

function validatePassword(password) {
    return /^(?=.*[A-Za-z])(?=.*\d).{10,}$/.test(password);
}

function validateIDNumber(idNumber) {
    if (!idNumber) return false;
    if (/\./.test(idNumber)) return false;
    if (/[^0-9-]/.test(idNumber)) return false;
    const cleanID = idNumber.replace(/-/g, '');
    if (!/^\d{12}$/.test(cleanID)) return false;
    if (idNumber.includes('-') && !/^\d{3}-\d{3}-\d{3}-\d{3}$/.test(idNumber)) return false;
    return true;
}

function cleanIDNumber(idNumber) {
    return idNumber ? idNumber.replace(/-/g, '') : '';
}

function maskPassword(password) {
    return password ? '*'.repeat(password.length) : '';
}

app.get('/', (req, res) => {
    res.sendFile(__dirname + '/protectaccess.html');
});

app.post('/protectaccess', (req, res) => {
    const { name, pw, IDnumber } = req.body;
    
    const validName = validateName(name);
    const validPassword = validatePassword(pw);
    const validID = validateIDNumber(IDnumber);
    const cleanedID = cleanIDNumber(IDnumber);
    const maskedPW = maskPassword(pw);
    
    if (validName && validPassword && validID) {
        const log = `[${new Date()}] SUCCESS | ${name} | ${cleanedID}\n`;
        fs.appendFileSync('accessresults.txt', log);
        res.send(`
            <!DOCTYPE html>
            <html>
            <head><title>Success</title><link rel="stylesheet" href="/styles.css"></head>
            <body style="font-family:Arial;background:linear-gradient(135deg,#667eea,#764ba2);display:flex;justify-content:center;align-items:center;height:100vh">
            <div style="background:white;padding:30px;border-radius:15px;text-align:center">
                <h1 style="color:green">✅ Successful</h1>
                <p>${name}, ${maskedPW}, ${cleanedID}</p>
                <a href="/" style="background:#667eea;color:white;padding:10px;text-decoration:none;border-radius:5px">Back</a>
            </div>
            </body>
            </html>
        `);
    } else {
        res.send(`
            <!DOCTYPE html>
            <html>
            <head><title>Denied</title><link rel="stylesheet" href="/styles.css"></head>
            <body style="font-family:Arial;background:linear-gradient(135deg,#667eea,#764ba2);display:flex;justify-content:center;align-items:center;height:100vh">
            <div style="background:white;padding:30px;border-radius:15px;text-align:center">
                <h1 style="color:red">❌ Access Denied Invalid Data</h1>
                <p>${name || 'Empty'}, ${maskedPW}, ${cleanedID || 'Empty'}</p>
                <a href="/" style="background:#667eea;color:white;padding:10px;text-decoration:none;border-radius:5px">Try Again</a>
            </div>
            </body>
            </html>
        `);
    }
});

app.listen(PORT, () => {
    console.log(`Server running at http://localhost:${PORT}`);
});