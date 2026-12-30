// الاستعادة في قاعدة فارغة فقط:  MONGODB_URI=... npm run restore -- backup.json
const fs=require('fs'),{MongoClient,BSON}=require('mongodb');
(async()=>{const file=process.argv[2];if(!file||!process.env.MONGODB_URI)throw Error('حدد ملف النسخة و MONGODB_URI');
 const data=BSON.EJSON.parse(fs.readFileSync(file,'utf8'),{relaxed:false}),client=await new MongoClient(process.env.MONGODB_URI).connect(),db=client.db('ostadh');
 try{for(const name of Object.keys(data))if(await db.collection(name).countDocuments())throw Error('القاعدة ليست فارغة: '+name);
  for(const[name,docs]of Object.entries(data))if(docs.length){await db.collection(name).insertMany(docs);console.log(name,docs.length)}}
 finally{await client.close()}})().catch(e=>{console.error(e.message);process.exit(1)});
