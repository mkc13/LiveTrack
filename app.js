const express = require('express');
const http = require('http');
const path = require('path');
const socketIo = require('socket.io');
const mongoose = require('mongoose');
const session = require('express-session');
const passport = require('passport');
const LocalStrategy = require('passport-local');
const User = require('./model/User');

const app = express();
const server = http.createServer(app);
const io = socketIo(server); 
const mongoUrl = "mongodb+srv://mayankchandra001303:Mayank06@cluster0.9yalh1q.mongodb.net/?retryWrites=true&w=majority&appName=Cluster0";
mongoose.connect(mongoUrl, {
}).then(() => {
    console.log('Connected to MongoDB');
}).catch(err => {
    console.error('Failed to connect to MongoDB', err);
});

app.set('view engine', 'ejs');
app.use(express.static(path.join(__dirname, "public")));
app.use(express.urlencoded({ extended: true }));
app.use(express.json());

app.use(session({
    secret: 'This is my secret',
    resave: false,
    saveUninitialized: false
}));

app.use(passport.initialize());
app.use(passport.session());
passport.use(new LocalStrategy(User.authenticate()));

passport.serializeUser(User.serializeUser());
passport.deserializeUser(User.deserializeUser());

let rooms = {}; 

function generateRoomKey() {
  return Math.random().toString(36).substring(2, 10);
}

io.on("connection", (socket) => {
    console.log("A new user connected");
    
    socket.on('createRoom', (callback) => {
        console.log("Room created!!!");
        const roomKey = generateRoomKey();
        rooms[roomKey] = [];
        socket.join(roomKey);
        rooms[roomKey].push(socket.id); 
        callback(roomKey); 
    });

    socket.on('joinRoom', (roomKey, callback) => {
        if (rooms[roomKey]) {
            console.log("Joined");
            socket.join(roomKey);
            rooms[roomKey].push(socket.id);
            callback(true);    
        } else {
            callback(false);
        }
    });

    socket.on("send-location", (data) => {
        const room = data.roomKey;
        io.to(room).emit("received-location", { id: socket.id, ...data });
    });

    socket.on("disconnect", () => {
        console.log("User disconnected");
        io.emit("user-disconnected", { id: socket.id });
    });
});


app.post('/register', async (req, res) => {
    try {
        const { name, email, username, password } = req.body;
        const existingUserStart = Date.now();
        const existingUser = await User.findOne({ $or: [{ username }, { email }] });
        console.log(`Checked existing user in ${Date.now() - existingUserStart}ms`);

        if (existingUser) {
            return res.status(400).send('Username or email already exists');
        }

        const newUser = new User({ name, email, username });
        const saveStart = Date.now();
        await User.register(newUser, password);
        console.log(`User saved in ${Date.now() - saveStart}ms`);

        req.session.userName = newUser.name;
        res.redirect('/room');
    } catch (err) {
        console.error('Error during registration:', err);
        res.status(500).send('Error registering new user');
    }
});

app.post('/login',passport.authenticate('local',{failureRedirect: '/login'}), async (req, res) => {
    const uname  = req.body.username;
    req.session.userName = req.user.name;
    res.redirect('/room');
});

app.get('/login', (req, res) => {
    res.render('login');
});

app.get('/register', (req, res) => {
    res.render('register');
});

app.get('/', (req, res) => {
    res.render('home');
});

app.get('/maps/:roomKey', (req, res) => {
    roomKey = req.params.roomKey;
    const naam = req.session.userName || 'Guest'; 
    res.render('index', { naam , roomKey });
});

app.get('/room',(req,res)=>{
    res.render('room');
})

const PORT = process.env.PORT || 3000;
server.listen(PORT, () => {
    console.log(`Server Running on port ${PORT}`);
});
