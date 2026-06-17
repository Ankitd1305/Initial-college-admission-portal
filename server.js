const bcrypt = require("bcryptjs");
const express = require("express");
const bodyParser = require("body-parser");
const mysql = require("mysql2");
const multer = require("multer");
const path = require("path");

const app = express();

app.use(bodyParser.json());
app.use(express.static("public"));

const db = mysql.createConnection({
    host: "localhost",
    user: "root",
    password: "ANKIT2007",
    database: "college_portal"
});

db.connect((err) => {
    if (err) {
        console.log("Database Error:", err);
    } else {
        console.log("MySQL Connected");
    }
});

app.get("/", (req, res) => {
    res.sendFile(__dirname + "/public/index.html");
});

app.post("/register", async (req, res) => {

    const { firstname, lastname, email, phone, password } = req.body;

    const hashedPassword = await bcrypt.hash(password, 10);

    const sql =
    "INSERT INTO students(firstname, lastname, email, phone, password) VALUES (?, ?, ?, ?, ?)";

    db.query(
        sql,
        [firstname, lastname, email, phone, hashedPassword],
        (err, result) => {

            if (err) {
                console.log(err);
                return res.json({
                    message: "Registration Failed"
                });
            }

            res.json({
                message: "Registration Successful"
            });

        }
    );

});

app.post("/login",(req,res)=>{

const {email,password}=req.body;

const sql=
"SELECT * FROM students WHERE email=?";

db.query(sql,[email],
async(err,result)=>{

if(err){
return res.json({
success:false,
message:"Database Error"
});
}

if(result.length===0){

return res.json({
success:false,
message:"User Not Found"
});
}

const user=result[0];

const match=
await bcrypt.compare(
password,
user.password
);

if(match){

res.json({
success:true,
message:"Login Successful"
});

}else{

res.json({
success:false,
message:"Incorrect Password"
});

}

});

});

app.post("/admission",(req,res)=>{

const {
student_name,
father_name,
mother_name,
dob,
gender,
blood_group,
phone,
email,
course,
address
}=req.body;

const sql=`
INSERT INTO admissions
(student_name,father_name,mother_name,dob,gender,blood_group,phone,email,course,address)
VALUES(?,?,?,?,?,?,?,?,?,?)
`;

db.query(
sql,
[
student_name,
father_name,
mother_name,
dob,
gender,
blood_group,
phone,
email,
course,
address
],
(err,result)=>{

if(err){
console.log(err);

return res.json({
message:"Admission Submission Failed"
});
}

res.json({
message:"Admission Submitted Successfully"
});

});

});

const storage = multer.diskStorage({
    destination: function (req, file, cb) {
        cb(null, "uploads/");
    },
    filename: function (req, file, cb) {
        cb(null, Date.now() + "-" + file.originalname);
    }
});

const upload = multer({ storage: storage });

app.post(
"/upload-documents",
upload.fields([
    { name: "photo", maxCount: 1 },
    { name: "aadhaar", maxCount: 1 },
    { name: "marksheet10", maxCount: 1 },
    { name: "marksheet12", maxCount: 1 },
    { name: "signature_file", maxCount: 1 }
]),
(req, res) => {

    const email = req.body.email;

    const photo =
        req.files.photo?.[0]?.filename || "";

    const aadhaar =
        req.files.aadhaar?.[0]?.filename || "";

    const marksheet10 =
        req.files.marksheet10?.[0]?.filename || "";

    const marksheet12 =
        req.files.marksheet12?.[0]?.filename || "";

    const signature =
        req.files.signature_file?.[0]?.filename || "";

    const sql = `
    INSERT INTO documents
    (student_email, photo, aadhaar,
     marksheet10, marksheet12, signature_file)
    VALUES (?, ?, ?, ?, ?, ?)
    `;

    db.query(
        sql,
        [
            email,
            photo,
            aadhaar,
            marksheet10,
            marksheet12,
            signature
        ],
        (err) => {

            if (err) {
                console.log(err);

                return res.json({
                    message: "Upload Failed"
                });
            }

            res.json({
                message: "Documents Uploaded Successfully"
            });

        }
    );
});

app.post("/admin-login",(req,res)=>{

const {username,password}=req.body;

const sql=
"SELECT * FROM admins WHERE username=? AND password=?";

db.query(
sql,
[username,password],
(err,result)=>{

if(result.length>0){

res.json({
success:true,
message:"Admin Login Successful"
});

}else{

res.json({
success:false,
message:"Invalid Credentials"
});

}

});

});

app.get("/students",(req,res)=>{

db.query(
"SELECT * FROM students",
(err,result)=>{

res.json(result);

});

});

app.listen(3000, () => {
    console.log("Server running on http://localhost:3000");
});