const express = require('express');
const cors = require('cors');
const { MongoClient, ServerApiVersion, ObjectId, } = require('mongodb');
require('dotenv').config();
const app = express();
const port = process.env.PORT || 3000;



const uri = `mongodb+srv://${process.env.DB_USER}:${process.env.DB_PASS}@programmingprojects.a8aga1n.mongodb.net/?retryWrites=true&w=majority&appName=ProgrammingProjects`;

// Create a MongoClient with a MongoClientOptions object to set the Stable API version
const client = new MongoClient(uri, {
  serverApi: {
    version: ServerApiVersion.v1,
    strict: true,
    deprecationErrors: true,
  }
});

async function run() {
  try {
    // Connect the client to the server	(optional starting in v4.7)
    await client.connect();

    const groupCollection = client.db("groupDB").collection("groups");



    // My Groups Data Update
    app.put('/groups/:id', async (req, res) => {
      const id = req.params.id;
      const filter = { _id: new ObjectId(id) }
      const options = { upsert: true };
      const updatedGroup = req.body;
      const updatedDoc = {
        $set: updatedGroup
      }
      const result = await groupCollection.updateOne(filter, updatedDoc, options);
      res.send(result);

    })





    // My Groups Data Delete

    app.delete('/mygroups/:id', async (req, res) => {
      const id = req.params.id;
      const query = { _id: new ObjectId(id) }
      const result = await groupCollection.deleteOne(query);
      res.send(result);
    })



    //  My Groups

    app.get("/mygroups/:email", async (req, res) => {
      const email = req.params.email;
      const query = { email: email }
      if (!email) {
        return res.status(400).send({ message: "Email is required" });
      }
      const result = await groupCollection.find(query).toArray();
      res.send(result);
    })



    // GroupDetails data

    app.get('/groups/:id', async (req, res) => {
      const id = req.params.id;
      const product = await groupCollection.findOne({ _id: new ObjectId(id) });
      res.json(product);
    });


    // AllGroup data

    app.get('/groups', async (req, res) => {
      const result = await groupCollection.find().toArray();
      res.send(result);
    })

    app.post("/groups", async (req, res) => {
      const newGroup = req.body;
      console.log(newGroup);
      const result = await groupCollection.insertOne(newGroup);
      res.send(result);

    })

    // featureGroup data

    app.get('/featuredgroups', async (req, res) => {
      const today = new Date().toISOString().split('T')[0];

      const ongoingGroups = await groupCollection.find({
        'startDate': { $gte: today }
      })
        .sort({ 'startDate': 1 })
        .limit(6)
        .toArray();

      let result = ongoingGroups;

      if (ongoingGroups.length < 6) {
        const remainingGroups = 6 - ongoingGroups.length;
        const past = await groupCollection.find({
          'startDate': { $lt: today }
        })
          .sort({ 'startDate': -1 })
          .limit(remainingGroups)
          .toArray();

        result = ongoingGroups.concat(past);
      }

      res.json(result);
    });

    // featureGroup data

    app.post("/featuredgroups", async (req, res) => {
      const newGroup = req.body;
      console.log(newGroup);
      const result = await groupCollection.insertOne(newGroup);
      res.send(result);

    })


    // Send a ping to confirm a successful connection
    // await client.db("admin").command({ ping: 1 });
    console.log("Pinged your deployment. You successfully connected to MongoDB!");
  } finally {
    // Ensures that the client will close when you finish/error
    // await client.close();
  }
}
run().catch(console.dir);




app.use(cors());
app.use(express.json());

app.get('/', (req, res) => {
  res.send('Server is working 1')
});

app.listen(port, () => {
  console.log(`Server is working perfectly ${port}`);

})


app.get("/test-db", async (req, res) => {
  try {
    const result = await client.db("admin").command({ ping: 1 });
    res.send("✅ MongoDB is connected and responsive.");
  } catch (error) {
    res.status(500).send("❌ Failed to connect to MongoDB.");
  }
});