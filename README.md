# 🚀 AIClient2API (A2) https://aiclient2api-to7s.onrender.com

**AIClient2API** হলো একটি শক্তিশালী এবং স্বয়ংসম্পূর্ণ (Self-hosted) AI Gateway যা আপনার বিভিন্ন AI সার্ভিসকে একটি সাধারণ **OpenAI-compatible API** এন্ডপয়েন্টে রূপান্তরিত করে। এর মাধ্যমে আপনি সহজেই মডেল রাউটিং, প্রোভাইডার পুল ম্যানেজমেন্ট এবং রিয়েল-টাইম লগ মনিটরিং করতে পারবেন।

---

## ✨ প্রধান বৈশিষ্ট্যসমূহ (Features)
*   **Unified API:** OpenAI-compatible API (`/v1/chat/completions`) ব্যবহার করে যেকোনো অ্যাপে ইন্টিগ্রেট করা যায়।
*   **ড্যাশবোর্ড:** একটি সুন্দর এবং রেসপন্সিভ ওয়েব কন্ট্রোল প্যানেল।
*   **মডেল রাউটিং:** আপনার প্রয়োজন অনুযায়ী মডেল এবং প্রোভাইডার সিলেক্ট করার সুবিধা।
*   **প্রোভাইডার পুল:** একাধিক প্রোভাইডার ম্যানেজ করা এবং অটোমেটিক ফেইলওভার সুবিধা।
*   **Docker Ready:** খুব সহজেই Docker বা Docker Compose এর মাধ্যমে ডেপ্লয় করা যায়।
*   **নিরাপদ:** সিকিউর কনফিগারেশন এবং `.gitignore` এর মাধ্যমে ক্রিডেনশিয়ালস সুরক্ষিত রাখা হয়।

---

## 🛠 আর্কিটেকচার (Architecture)
```text
Client / App
     │
     │  OpenAI-compatible API
     ▼
AIClient2API (Gateway)
     ├──► Model Router
     ├──► Provider Pool
     └──► OpenAI-compatible upstream
🚀 কুইক স্টার্ট (Quick Start)
১. লোকাল সেটআপ
প্রথমে রিপোজিটরি ক্লোন করুন এবং ডিপেন্ডেন্সি ইন্সটল করুন:

Bash
git clone [https://github.com/YOUR_USERNAME/AIClient2API.git](https://github.com/YOUR_USERNAME/AIClient2API.git)
cd AIClient2API
npm install
npm start
আপনার ব্রাউজারে http://localhost:3000 ওপেন করুন।

২. Docker ডেপ্লয়মেন্ট
সহজেই ডকার ব্যবহার করে রান করুন:

Bash
docker compose up -d --build
⚙️ কনফিগারেশন
সার্ভার প্রথমবার রান করার পর একটি config.json ফাইল তৈরি হবে। সেটি এডিট করে আপনার এপিআই কি (API Key) এবং প্রোভাইডার কনফিগার করুন:

JSON
{
  "defaultModel": "your-model-name",
  "providers": {
    "your-provider": {
      "enabled": true,
      "baseUrl": "[https://api.example.com](https://api.example.com)",
      "apiKey": "YOUR_SECRET_KEY"
    }
  }
}
⚠️ গুরুত্বপূর্ণ সতর্কতা (Disclaimer)
এটি একটি Generic Gateway Starter। এটি কোনো ধরনের প্রোভাইডার-স্পেসিফিক বাইপাস বা বেআইনি কাজের জন্য নয়।

যেকোনো প্রোভাইডার ব্যবহার করার সময় তাদের Terms of Service এবং Privacy Policy মেনে চলুন।

কখনোই config.json বা এপিআই কি গিটহাবে পুশ করবেন না।

📜 লাইসেন্স
এই প্রকল্পটি GNU GPL v3 লাইসেন্সের অধীনে। ব্যবহারের আগে লাইসেন্স ফাইলটি পড়ে নিন।

🌟 সাপোর্ট করুন
এই প্রজেক্টটি ভালো লাগলে একটি Star ⭐ দিন! কোনো সমস্যা হলে Issues ট্যাবে জানান।

Built with ❤️ for the AI Community.
