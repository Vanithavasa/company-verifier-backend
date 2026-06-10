import express from "express";
import cors from "cors";
import axios from "axios";
import dotenv from "dotenv";

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());

app.get("/search", async (req, res) => {
  const { company } = req.query;

  if (!company) {
    return res.status(400).json({ error: "Company name is required" });
  }

  const slug = company.toLowerCase().replace(/\s+/g, "-");
  const encoded = encodeURIComponent(company);

  const results = {
    company,
    linkedin: `https://www.linkedin.com/company/${slug}`,
    twitter: `https://twitter.com/search?q=${encoded}&f=user`,
    google: `https://www.google.com/search?q=${encoded}+official+website`,
  };

  // If Google API key is set, fetch the official website
  if (process.env.GOOGLE_API_KEY && process.env.GOOGLE_CSE_ID) {
    try {
      const response = await axios.get(
        `https://www.googleapis.com/customsearch/v1`,
        {
          params: {
            key: process.env.GOOGLE_API_KEY,
            cx: process.env.GOOGLE_CSE_ID,
            q: `${company} official website`,
            num: 1,
          },
        }
      );
      const firstResult = response.data.items?.[0];
      if (firstResult) {
        results.officialWebsite = firstResult.link;
        results.officialWebsiteTitle = firstResult.title;
      }
    } catch (err) {
      results.officialWebsite = null;
    }
  }

  res.json(results);
});

app.listen(5000, () => {
  console.log("Server running on http://localhost:5000");
});