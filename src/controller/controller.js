const { QueryTypes } = require('sequelize');
const sequelize  = require('../databases/connection.js');
const Joi = require('joi').extend(require("@joi/date"));
const jwt = require('jsonwebtoken');
const { func } = require('joi');
const { use } = require('../routes/route.js');

const AUTHTENTICATIONTOKEN = "tiramisu";



const ROLES = {
    S: "Supervisor",
    K: "Kasir",
    C: "Customer"
}

const ROLES_ID = {
    S: 1,
    K: 2,
    C: 3
}

const ROLES_USER = {
    1: "S",
    2: "K",
    3: "C"
}

function generatedbarcode(){
    var barcode = "";
    var possible = "0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ";
    var possibleLength = possible.length;

    for(var i = 0; i < 7; i++){
        barcode += possible.charAt(Math.floor(Math.random() * possibleLength));
    }
    return barcode;
}

async function cekbarcode(barcode){
    let [results, metadata] = await sequelize.query("SELECT * FROM products WHERE barcode = ?",{
        replacements: [barcode],
    });
    if(results.length == 0){
        return false;
    }
    return true;
}
function formated(angka) {
    var reverse = angka.toString().replace(/[^,\d]/g, ''),
        reverse2 = reverse.split(','),
        reverse3 = reverse2[0].length % 3,
        rupiah = reverse2[0].substr(0, reverse3),
        ribuan = reverse2[0].substr(reverse3).match(/\d{3}/gi);

    if (ribuan) {
        separator = reverse3 ? '.' : '';
        rupiah += separator + ribuan.join('.');
    }
    rupiah = reverse2[1] != undefined ? rupiah + ',' + reverse2[1] : rupiah;
    return 'Rp ' + rupiah;
}

function convertToInteger(rupiah) {
    var angka = parseInt(rupiah.replace(/[^,\d]/g, '').replace(',', ''));
    return angka;
}

function middleware(role,message="Unauthorized"){
    return (req,res,next) => {
        const token = req.header("x-auth-token");
        if(!token){
            return res.status(401).json({message});
        }
        const payload = jwt.verify(token,AUTHTENTICATIONTOKEN);
        if(role == "ALL" || role == payload.role){
            req.body = {...req.body,...payload};
            next();
        }else{
            return res.status(401).json({message});
        }
    }
}

const addUsers = async (req,res) => {
    const username = req.body.username;
    const email = req.body.email;
    const role = req.body.role;
    const nama = req.body.nama;
    const password = req.body.password;
    const confirmation_password = req.body.confirmation_password;

    if(!username || !email || !role || !nama || !password || !confirmation_password){
        return res.status(400).json({
            message: "Bad Request"
        });
    }

    let[results,metadata] = await sequelize.query("SELECT * FROM users WHERE username = ? ",{
        replacements: [username],
    });
    
    if(results.length > 0){
        return res.status(400).json({
            message: "Username must Unique"
        });
    }

    [results,metadata] = await sequelize.query("SELECT * FROM users WHERE email = ? ",{
        replacements: [email],
    });

    if(results.length > 0){
        return res.status(400).json({
            message: "Email must Unique"
        });
    }

    if(password != confirmation_password){
        return res.status(400).json({
            message: "Password and Confirmation Password not match"
        });
    }

    if(!ROLES[role]){
        return res.status(400).json({
            message: "Role hanya bisa diisi dengan S/K/C saja"
        });
    }

    let userbaru = {}
    let saldo = -1;
    if(role == "C"){
        userbaru = {
            username: username,
            email: email,
            role: ROLES[role],
            nama: nama,
            password: password,
            saldo: formated(1000000)
        }
        saldo = 1000000;
    }else{
        userbaru = {
            username: username,
            email: email,
            role: ROLES[role],
            nama: nama,
            password: password,
        }
    }

    await sequelize.query("INSERT INTO users (username,email,role,name,password,saldo) VALUES (?,?,?,?,?,?)",{
        replacements: [username,email,ROLES_ID[role],nama,password,saldo]
    });

    await sequelize.query("INSERT INTO logs(history) VALUES (?)",{
        replacements: [`${ROLES[role]} baru berhasil ditambahkan dengan username ${username}!`]
    });
    return res.status(201).json(userbaru);
}

const loginUsers = async (req,res) => {
    const username = req.body.username;
    const password = req.body.password;

    if(!username || !password){
        return res.status(400).json({
            message: "Bad Request"
        });
    }

    let[results,metadata] = await sequelize.query("SELECT * FROM users WHERE username = ?",{
        replacements: [username]
    });

    if(results.length == 0){
        return res.status(404).json({
            message: "Users not found"
        });
    }

    const users = results[0];
    if(users.password!==password){
        return res.status(400).json({
            message: "Password is Wrong"
        });
    }

    const token = jwt.sign({
        username: users.username,
        role: users.role,
    },AUTHTENTICATIONTOKEN,{
        expiresIn: "10m"
    });

    await sequelize.query("INSERT INTO logs(history) VALUES (?)",{
        replacements: [`${username} dengan role ${ROLES[ROLES_USER[users.role]]} berhasil login`]
    });

    return res.status(200).json({
        username: users.username,
        role: ROLES[users.role],
        token: token
    });
}
const addProducts = async (req,res) => {
    const nama = req.body.nama;
    const stok = req.body.stok;
    const harga = req.body.harga;

    if(!nama || !stok || !harga){
        return res.status(400).json({
            message: "Bad Request"
        });
    }

    if(parseInt(convertToInteger(harga)) <= 0){
        return res.status(400).json({
            message: "Harga tidak boleh kurang dari 0"
        });
    }

    if(parseInt(stok) <= 0){
        return res.status(400).json({
            message: "Stok tidak boleh kurang dari 0"
        });
    }

    let barcode = generatedbarcode();
    while(await cekbarcode(barcode)){
        barcode = generatedbarcode();
    }
    let [results,metadata] = await sequelize.query("SELECT * FROM users where username = ?",{
        replacements: [req.body.username]
    });
    const users = results[0];

    await sequelize.query("INSERT INTO products (barcode,byid,nama,stok,harga,byname) VALUES (?,?,?,?,?,?)",{
        replacements: [barcode,users.id,nama,stok,convertToInteger(harga),users.username]
    });
    await sequelize.query("INSERT INTO logs(history) VALUES (?)",{
        replacements: [`${users.username} dengan role ${ROLES[ROLES_USER[users.role]]} berhasil menambahkan produk baru dengan nama ${nama}!`]
    });


    return res.status(200).json({
        ditambahkan_oleh: users.name,
        barcode: barcode,
        nama: nama,
        stok: stok,
        harga : harga
    });
}
const addItem = async (req,res) => {
    const barcode = req.body.barcode;
    const jumlah_beli = req.body.jumlah_beli;
    if(!barcode || !jumlah_beli){
        return res.status(400).json({
            message: "Bad Request"
        });
    }

    const semuabarcode = barcode.split(",");
    const semuajumlahbeli = jumlah_beli.split(",");
    if(semuabarcode.length != semuajumlahbeli.length){
        return res.status(400).json({
            message: "Jumlah barcode dan jumlah beli gak sama!"
        });
    }

    const username = req.body.username;
    let [results,metadata] = await sequelize.query("SELECT * FROM users where username = ?",{
        replacements: [username]
    });
    const users = results[0];

    let produk = [];
    for (let i=0;i<semuabarcode.length;i++){
        let[results,metadata] = await sequelize.query("SELECT * FROM products WHERE barcode = ?",{
            replacements: [semuabarcode[i]]
        });
        if(results.length == 0){
            return res.status(404).json({
                message: `Item with barcode ${all_barcodes[i]} gak ada!`
            });
        }else {
            const stok = results[0].stok;
            if(stok - parseInt(semuajumlahbeli[i]) < 0){
                return res.status(400).json({
                    message: `Stok item for barcode ${all_barcodes[i]} tidak mencukupi!`
                });
            }
        }
        produk.push(results[0]);
    }
    let cart = {};
    [results,metadata] = await sequelize.query("SELECT * FROM carts WHERE user_id = ?",{
        replacements: [users.id]
    });

    if(results.length > 0){
        cart = results[0];
    }else{
        await sequelize.query("INSERT INTO carts (user_id) VALUES (?)",{
            replacements: [users.id]
        });
        [results,metadata] = await sequelize.query("SELECT * FROM carts WHERE user_id = ?",{
            replacements: [users.id]
        });
        cart = results[0];
    }
    [results,metadata] = await sequelize.query("SELECT * FROM items_cart WHERE cart_id = ?",{
        replacements: [cart.id]
    });
    const items_cart = results;
    for(let i=0; i<semuabarcode.length;i++){
        let found = false;
        const itemdicart = items_cart.find(item => item.barcode == semuabarcode[i]);

        if(itemdicart){
           
            const prev = itemdicart.quantity;
            console.log(prev);
            const price = itemdicart.harga;
            await sequelize.query("UPDATE items_cart SET quantity = ?, subtotal = ? WHERE barcode = ?",{
                replacements: [parseInt(prev) + parseInt(semuajumlahbeli[i]),(parseInt(prev) + parseInt(semuajumlahbeli[i])) * price,semuabarcode[i]]
            });
        }else{
            await sequelize.query("INSERT INTO items_cart (cart_id,barcode,quantity,harga,subtotal,nama) VALUES (?,?,?,?,?,?)",{
                replacements: [cart.id,semuabarcode[i],parseInt(semuajumlahbeli[i]),produk[i].harga,parseInt(semuajumlahbeli[i]) * produk[i].harga,produk[i].nama]
            });
        }
    }
    [results,metadata] = await sequelize.query("SELECT * FROM items_cart WHERE cart_id = ?",{
        replacements: [cart.id]
    });
    let updated = results.map(item => ({
        barcode: item.barcode,
        nama: item.nama,
        jumlah_beli: item.quantity,
        harga: formated(item.harga),
        subtotal: formated(item.subtotal)
    }));

    [results,metadata] = await sequelize.query("SELECT SUM(subtotal) FROM items_cart WHERE cart_id = ?",{
        replacements: [cart.id]
    });

    const subtotal_items = results[0]["SUM(subtotal)"];
    for(let i=0; i<semuabarcode.length;i++){
        await sequelize.query("INSERT into logs(history) values(?)",{
            replacements: [`${users.nama} dengan role Customer menambahkan ${produk[i].nama} sebanyak ${jumlah_beli[i]}`]
        });
    }

    return res.status(200).json({
        nama_customer: users.name,
        total_produk: updated.length,
        total_harga: formated(parseInt(subtotal_items)),
        list_produk: updated
    });
}
const CHECKOUT = async (req,res) => {
    const username = req.body.username;
    let usernamekasir = '';
    try{
        const token = req.header("x-auth-token");
        if(!token){
            return res.status(401).send("Unauthorized");
        }
        const payload = jwt.verify(token,AUTHTENTICATIONTOKEN);
        if(payload.role==2){
            usernamekasir = payload.username;
        }else{
            return res.status(401).send("Role anda bukan kasir!");
        }
    }catch(err){
        return res.status(401).send("Unauthorized");
    }
    if(!username){
        return res.status(400).json({
            message: "Bad Request"
        });
    }
    let [results,metadata] = await sequelize.query("SELECT * FROM users WHERE username = ?",{
        replacements: [username]
    });

    if(results.length == 0){
        return res.status(404).json({
            message: "User not found!"
        });
    }
    const users = results[0];
    if(users.role != 3){
        return res.status(400).json({
            message: "User ini bukan customer!"
        });
    }
    [results,metadata] = await sequelize.query("SELECT * FROM carts WHERE user_id = ?",{
        replacements: [users.id]
    });
    const cart = results[0];
    [results,metadata] = await sequelize.query("SELECT * FROM items_cart WHERE cart_id = ?",{
        replacements: [cart.id]
    });
    const items_cart = results;
    if(items_cart.length == 0){
        return res.status(400).json({
            message: "Cart kosong!"
        });
    }
    let subtotal=0;
    let selecteditems = [];
    let pendingitems = [];
    for(let i=0;i<items_cart.length;i++){
        [results, metadata] = await sequelize.query("SELECT * FROM PRODUCTS WHERE barcode = ?",{
            replacements: [items_cart[i].barcode]
        });

        const productstok = results[0].stok;
        if(productstok - items_cart[i].quantity >= 0){
            subtotal = subtotal+items_cart[i].subtotal;
            selecteditems.push(items_cart[i]);
        }else{
            pendingitems.push(items_cart[i]);
        }
    }
    if(users.saldo - parseInt(subtotal) < 0){
        return res.status(400).json({
            message: "Saldo tidak mencukupi!"
        });


    }
    [results,metadata] = await sequelize.query("SELECT * FROM users WHERE username = ?",{
        replacements: [usernamekasir]
    });

    const kasir = results[0];
    await sequelize.query("INSERT INTO relations(customer_id, kasir_id) values(?,?)", {
        replacements: [users.id, kasir.id]
    });
    [results, metadata] = await sequelize.query("SELECT * FROM relations order by id desc");
    const relations = results[0].id;


    for(let i=0;i<selecteditems.length;i++){
        await sequelize.query("INSERT INTO history(id_history, barcode, nama, quantity, harga, subtotal) VALUES(?,?,?,?,?,?)", {
            replacements: [relations,selecteditems[i].barcode, selecteditems[i].nama, selecteditems[i].quantity, selecteditems[i].harga, selecteditems[i].subtotal]
        });
    }

    for(let i=0;i<selecteditems.length;i++){
        [results, metadata] = await sequelize.query("SELECT * FROM PRODUCTS WHERE barcode = ?",{
            replacements: [selecteditems[i].barcode]
        });
        const productstok = results[0].stok;
        await sequelize.query("UPDATE products SET stok = ? WHERE barcode = ?",{
            replacements: [productstok - selecteditems[i].quantity,selecteditems[i].barcode]
        });
    }
//co
    for(let i=0;i<selecteditems.length;i++){
        await sequelize.query("DELETE FROM items_cart WHERE barcode = ? AND cart_id = ?",{
            replacements: [selecteditems[i].barcode, selecteditems[i].cart_id]
        });
    }
    for(let i=0;i<selecteditems.length;i++){
        await sequelize.query("INSERT into logs(history) values(?)",{
            replacements: [`${kasir.nama} dengan role Kasir berhasil input produk ${selecteditems[i].nama} sejumlah ${selecteditems[i].quantity}`]
        });
    }

    for(let i=0;i<pendingitems.length;i++){
        await sequelize.query("INSERT into logs(history) values(?)",{
            replacements: [`${kasir.nama} dengan role Kasir gagal input produk ${pendingitems[i].nama} sejumlah ${pendingitems[i].quantity} karna kurang stok`]
        });
    }

    await sequelize.query("UPDATE users SET saldo = ? WHERE id = ?",{
        replacements: [users.saldo - subtotal,users.id]
    });

    return res.status(200).json({
        nama_kasir: kasir.nama,
        nama_customer: users.name,
        total_bayar: "Rp "+ subtotal,
        saldo_customer:"Rp "+ users.saldo,
        sisa_saldo: "Rp "+ users.saldo - subtotal,
        produk: selecteditems.map((item) => {
            return {
                barcode: item.barcode,
                nama: item.nama,
                jumlah_beli: item.quantity,
                harga: "Rp "+ item.harga,
                subtotal:"Rp "+ item.subtotal
            }
        })
    });
    
}
const getLog = async (req,res) => {
    let [results, metadata] = await sequelize.query("SELECT * FROM logs");
    const logs = results;
    let listnya = [];

    for(let i=0;i<logs.length;i++){
        listnya.push(logs[i].history);
    }
    return res.status(200).json({
        log: listnya
    });

    // return res.status(200).json({
    //     logs: results.map((item) => {
    //         return {
    //             id: item.id,
    //             history: item.history
    //         }
    //     })
    // });
}

const getHistory = async (req,res) => {
    let userlogin = "";
    let userrole = -1;

    try{
        const token =  req.header("x-auth-token");
        if(!token){
            return res.status(401).send("Unauthorized");
        }
        const payload = jwt.verify(token, AUTHTENTICATIONTOKEN);

        if(payload.role == 2 || payload.role == 3){
            userlogin = payload.username;
            userrole = payload.role;
        }else{
            return res.status(401).send("role tidak sesuai");
        }
    }catch(err){
        return res.status(401).send(err.message.toString());
    }
    [results, metadata] = await sequelize.query("SELECT * FROM users WHERE username = ?",{
        replacements: [userlogin]
    });
    const users = results[0];
    [results, metadata] = await sequelize.query("SELECT * FROM relations WHERE customer_id = ? OR kasir_id =?",{
        replacements: [users.id, users.id]
    });
    const ckck = results;
    let temp = [];

    for(let i=0;i<ckck.length;i++){
        [results, metadata] = await sequelize.query("SELECT * FROM history WHERE id_history = ?",{
            replacements: [ckck[i].id]
        });
        let subtotal = 0;
        const list_produk = results.map(item=>({
            barcode: item.barcode,
            nama: item.nama,
            jumlah_beli: item.quantity,
            harga: item.harga,
            subtotal: item.subtotal
        }));

        [result, metadata] = await sequelize.query("SELECT SUM(SUBTOTAL) FROM history WHERE id_history =?", {
            replacements: [ckck[i].id]
        });

        subtotal = result[0]["SUM(SUBTOTAL)"];

        [result, metadata] = await sequelize.query("SELECT * FROM users WHERE id = ?",{
            replacements: [ckck[i].customer_id]
        });

        const customer = result[0];

        [result, metadata] = await sequelize.query("SELECT * FROM users WHERE id = ?",{
            replacements: [ckck[i].kasir_id]
        });

        const kasir = result[0];

        if(userrole == 2){
                temp.push({
                    username_customer: customer.username,
                    nama_customer: customer.nama,
                    total_produk: list_produk.length,
                    total_bayar: subtotal,
                    list_produk: list_produk
                });
        }else{
            temp.push({
                username_kasir: kasir.username,
                nama_kasir: kasir.nama,
                total_produk: list_produk.length,
                total_harga: subtotal,
                list_produk: list_produk
            });
        }
    }
    return res.status(200).json({
        role: ROLES[ROLES_USER[userrole]],
        username_kasir: userlogin,
        nama_kasir: users.nama,
        history: temp
    });
}



module.exports = {
    addUsers,loginUsers,middleware,addProducts,addItem,CHECKOUT,getLog,getHistory
}