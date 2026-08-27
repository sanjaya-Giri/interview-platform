import { ChatGroq } from "@langchain/groq";
import dotenv from "dotenv";
dotenv.config();

const llm = new ChatGroq({
  model: "llama-4-scout-17b-16e-instruct",
  temperature: 0.2,
  maxTokens: 2500,
  maxRetries: 2,
});

export default llm;
