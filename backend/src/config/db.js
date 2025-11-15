import mongoose  from "mongoose";



const dbContion = async() => {
    try {
       const contion = await  mongoose.connect(process.env.DB_URI)
       console.log(`db is connected ${contion.connection.host}`)
       return contion;
    } catch (error) {
        console.log("error was commig ", error)
        process.exit(1)
    }
}


export {dbContion}