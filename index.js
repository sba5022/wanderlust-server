const express = require('express');
const { ObjectId } = require("mongodb");
const { MongoClient, ServerApiVersion } = require('mongodb');
const dotenv = require('dotenv');
const cors = require('cors');
const { createRemoteJWKSet, jwtVerify } = require('jose-cjs');
dotenv.config();
const app = express();
const port = process.env.PORT;
app.use(cors());
app.use(express.json());
const uri = process.env.MONGODB_URI;
const client = new MongoClient(uri, {
  serverApi: {
    version: ServerApiVersion.v1,
    strict: true,
    deprecationErrors: true,
  }
});
const JWKS = createRemoteJWKSet(
  new URL(`${process.env.CLIENT_URL}/api/auth/jwks`)
)
const verifyToken = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return res.status(401).json({ message: "No token provided" });
    }

    const token = authHeader.split(" ")[1];
console.log(token)
    const { payload } = await jwtVerify(token, JWKS);

    req.user = payload;

    next();
  } catch (error) {
    console.log(error)
    return res.status(403).json({ message: "Invalid token" });
    
  }
};

async function run() {
  try {

    await client.connect();
    const db = client.db("wanderlust");
    const destinationCollection = db.collection("destinations");
    const bookingCollection = db.collection('bookings')

    app.post('/bookings', async (req, res) => {


      const bookingData = req.body;
      console.log(bookingData);
      // destinationCollection.insertOne(destinationData)
      const result = await bookingCollection.insertOne(bookingData);
      res.json(result);

    });
    app.get('/bookings/:userID',verifyToken, async (req, res) => {
      const { userID } = req.params;
      const result = await bookingCollection.find({ userID: userID }).toArray();
      res.json(result);
    })

    app.delete('/bookings/:bookingId',verifyToken, async (req, res) => {
      const { bookingId } = req.params;
      const result = await bookingCollection.deleteOne({ _id: new ObjectId(bookingId) });
      res.json(result)
    })

    app.get('/destinations', async (req, res) => {
      const getResult = await destinationCollection.find().toArray();
      res.json(getResult);
    });

    app.post('/destinations', async (req, res) => {
      console.log(req.body);

      const destinationData = req.body;
      console.log(destinationData);
      // destinationCollection.insertOne(destinationData)
      const result = await destinationCollection.insertOne(destinationData);
      res.json(result);

    });
    app.get('/destinations/:id',verifyToken, (req,res,next)=>{
const header = req.headers.authorization
console.log(header);

  next()


    } ,
    async (req, res) => {
      const { id } = req.params;

      const sGetresult = await destinationCollection.findOne({ _id: new ObjectId(id) });
      res.json(sGetresult);
    });
    app.patch('/destinations/:id', async (req, res) => {
      const { id } = req.params;
      const updateData = req.body;
      const result = await destinationCollection.updateOne(
        { _id: new ObjectId(id) },
        { $set: updateData }
      );
      res.json(result);
    });
    app.delete('/destinations/:id', async (req, res) => {
      const { id } = req.params;

      const result = await destinationCollection.deleteOne(
        { _id: new ObjectId(id) },

      );
      res.json(result);
    });




    // await client.db("admin").command({ ping: 1 });
    console.log("Pinged your deployment. You successfully connected to MongoDB!");
  } finally {

    // await client.close();
  }
}
run().catch(console.dir);


app.get('/', (req, res) => {
  res.send('ok');
});
app.listen(port, () => {
  console.log(`Server is running on port ${port}`);
});
// I0gpWap9D4TAVdl3