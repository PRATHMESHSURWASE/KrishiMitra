import httpx

LANGUAGE_NAMES = {
    "en": "English",
    "hi": "Hindi (हिन्दी)",
    "mr": "Marathi (मराठी)",
    "gu": "Gujarati (ગુજરાતી)",
    "pa": "Punjabi (ਪੰਜਾਬੀ)",
    "bn": "Bengali (বাংলা)",
    "ta": "Tamil (தமிழ்)",
    "te": "Telugu (తెలుగు)",
    "kn": "Kannada (ಕನ್ನಡ)",
    "ml": "Malayalam (മലയാളം)",
}

GREETINGS = {
    "en": "Namaste! Here is practical guidance for your question:",
    "hi": "नमस्ते किसान भाई! आपके प्रश्न का सरल उत्तर:",
    "mr": "नमस्कार शेतकरी मित्र! तुमच्या प्रश्नाचे सोपे मार्गदर्शन:",
    "gu": "નમસ્તે ખેડૂત મિત્ર! તમારા પ્રશ્નનું સરળ માર્ગદર્શન:",
    "pa": "ਸਤ ਸ੍ਰੀ ਅਕਾਲ ਕਿਸਾਨ ਵੀਰ! ਤੁਹਾਡੇ ਸਵਾਲ ਦਾ ਸੌਖਾ ਜਵਾਬ:",
    "bn": "নমস্কার কৃষক বন্ধু! আপনার প্রশ্নের সহজ পরামর্শ:",
    "ta": "வணக்கம் விவசாய நண்பரே! உங்கள் கேள்விக்கான எளிய வழிகாட்டல்:",
    "te": "నమస్కారం రైతు మిత్రమా! మీ ప్రశ్నకు సులభమైన సూచన:",
    "kn": "ನಮಸ್ಕಾರ ರೈತ ಮಿತ್ರರೇ! ನಿಮ್ಮ ಪ್ರಶ್ನೆಗೆ ಸರಳ ಮಾಹಿತಿ:",
    "ml": "നമസ്കാരം കർഷക സുഹൃത്തേ! നിങ്ങളുടെ ചോദ്യത്തിനുള്ള ലളിതമായ നിർദ്ദേശം:",
}

OFFLINE_CLOSING = {
    "en": "Note: This is general advisory guidance. Confirm exact dosages or scheme rules with your local Krishi Vigyan Kendra (Kisan Call Centre: 1800-180-1551).",
    "hi": "नोट: यह सामान्य कृषि सलाह है। सटीक दवा मात्रा या योजना नियम के लिए नजदीकी कृषि विज्ञान केंद्र (किसान कॉल सेंटर: 1800-180-1551) से पुष्टि करें।",
    "mr": "टीप: हा सामान्य सल्ला आहे. अचूक मात्रा किंवा योजनेच्या नियमांसाठी जवळच्या कृषी विज्ञान केंद्राशी (1800-180-1551) संपर्क साधा.",
    "gu": "નોંધ: આ સામાન્ય ખેતી સલાહ છે. ચોક્કસ માત્રા માટે નજીકના કૃષિ વિજ્ઞાન કેન્દ્ર (1800-180-1551) નો સંપर्क કરો.",
    "pa": "ਨੋਟ: ਇਹ ਆਮ ਖੇਤੀ ਸਲਾਹ ਹੈ। ਸਹੀ ਮਾਤਰਾ ਲਈ ਨੇੜਲੇ ਕ੍ਰਿਸ਼ੀ ਵਿਗਿਆਨ ਕੇਂਦਰ (1800-180-1551) ਨਾਲ ਸੰਪਰਕ ਕਰੋ।",
    "bn": "দ্রষ্টব্য: এটি সাধারণ কৃষি পরামর্শ। সঠিক মাত্রার জন্য নিকটস্থ কৃষি বিজ্ঞান কেন্দ্রে (1800-180-1551) যোগাযোগ করুন।",
    "ta": "குறிப்பு: இது பொதுவான வேளாண் ஆலோசனை. துல்லியமான அளவிற்கு அருகிலுள்ள வேளாண் அறிவியல் நிலையத்தை (1800-180-1551) அணுகவும்.",
    "te": "గమనిక: ఇది సాధారణ వ్యవసాయ సూచన. ఖచ్చితమైన మోతాదు కోసం సమీప కృషి విజ్ఞాన కేంద్రం (1800-180-1551) ని సంప్రదించండి.",
    "kn": "ಸೂಚನೆ: ಇದು ಸಾಮಾನ್ಯ ಕೃಷಿ ಸಲಹೆ. ನಿಖರ ಪ್ರಮಾಣಕ್ಕಾಗಿ ಸಮೀಪದ ಕೃಷಿ ವಿಜ್ಞಾನ ಕೇಂದ್ರ (1800-180-1551) ಸಂಪರ್ಕಿಸಿ.",
    "ml": "കുറിപ്പ്: ഇത് പൊതുവായ കാർഷിക നിർദ്ദേശമാണ്. കൃത്യമായ അളവിനായി അടുത്തുള്ള കൃഷി വിജ്ഞാന കേന്ദ്രവുമായി (1800-180-1551) ബന്ധപ്പെടുക.",
}


async def generate_assistant_reply(payload: dict) -> dict:
    message = (payload.get("message") or "").strip()
    lang = payload.get("language") or "en"
    lang_label = LANGUAGE_NAMES.get(lang, "English")
    ctx = payload.get("farmerContext") or {}
    gemini_key = payload.get("geminiApiKey")
    openai_key = payload.get("openaiApiKey")

    system_prompt = (
        f"You are KrishiMitra AI, a helpful, trustworthy agricultural assistant for Indian farmers. "
        f"Respond strictly in {lang_label}. "
        f"Use short, simple sentences that a farmer with basic literacy can easily understand. "
        f"Farmer profile context: Name={ctx.get('farmerName','Farmer')}, State={ctx.get('state','')}, "
        f"District={ctx.get('district','')}, Soil={ctx.get('soilType','Unknown')}, "
        f"CurrentCrops={ctx.get('currentCrops',[])}, Season={ctx.get('season','')}. "
        f"Safety rules: Never invent official government scheme numbers, never give unverified toxic chemical pesticide dosages, "
        f"and clearly state uncertainty when lab tests or local expert checks are needed."
    )

    if gemini_key:
        try:
            url = f"https://generativelanguage.googleapis.com/v1beta/models/{payload.get('llmModel','gemini-2.0-flash')}:generateContent"
            async with httpx.AsyncClient(timeout=12.0) as client:
                resp = await client.post(
                    url,
                    params={"key": gemini_key},
                    json={
                        "contents": [
                            {"role": "user", "parts": [{"text": f"{system_prompt}\n\nFarmer question: {message}"}]}
                        ]
                    },
                )
                if resp.status_code == 200:
                    data = resp.json()
                    text = data["candidates"][0]["content"]["parts"][0]["text"]
                    return {
                        "reply": text,
                        "language": lang,
                        "sourceMode": "GEMINI_LLM_LIVE",
                        "disclaimer": "AI guidance is advisory; confirm chemical inputs or scheme eligibility with local agriculture officials.",
                    }
        except Exception:
            pass

    if openai_key:
        try:
            async with httpx.AsyncClient(timeout=12.0) as client:
                resp = await client.post(
                    "https://api.openai.com/v1/chat/completions",
                    headers={"Authorization": f"Bearer {openai_key}"},
                    json={
                        "model": "gpt-4o-mini",
                        "messages": [
                            {"role": "system", "content": system_prompt},
                            {"role": "user", "content": message},
                        ],
                    },
                )
                if resp.status_code == 200:
                    data = resp.json()
                    text = data["choices"][0]["message"]["content"]
                    return {
                        "reply": text,
                        "language": lang,
                        "sourceMode": "OPENAI_LLM_LIVE",
                        "disclaimer": "AI guidance is advisory; confirm chemical inputs or scheme eligibility with local agriculture officials.",
                    }
        except Exception:
            pass

    # Verified Agronomic Knowledge Engine Fallback (works with zero external LLM keys)
    q = message.lower()
    greeting = GREETINGS.get(lang, GREETINGS["en"])
    closing = OFFLINE_CLOSING.get(lang, OFFLINE_CLOSING["en"])
    loc_text = f"{ctx.get('district')}, {ctx.get('state')}".strip(", ") or "your region"

    if any(w in q for w in ["mandi", "price", "sell", "market", "profit", "मंडी", "बाजार", "भाव", "विक्री"]):
        body = (
            f"1. Do not pick a market only by the highest selling price.\n"
            f"2. Check diesel cost, vehicle trips, mandi fees (~1–3%), and spoilage risk during travel.\n"
            f"3. Open KrishiMitra's 'AI Mandi & Profit Optimizer' to compare net profit across nearby and state mandis from {loc_text}."
        )
    elif any(w in q for w in ["disease", "spot", "blight", "leaf", "pest", "रोग", "किड", "पत्ता", "कीट"]):
        body = (
            "1. Take a clear daylight photo of the affected leaf and upload it in 'Crop Disease Detection'.\n"
            "2. Remove heavily damaged leaves and avoid watering leaves in the evening.\n"
            "3. Never spray strong chemicals without confirming whether the cause is fungal, viral, or nutrient deficiency."
        )
    elif any(w in q for w in ["soil", "fertilizer", "urea", "npk", "ph", "खाद", "मिट्टी", "खत"]):
        body = (
            "1. Enter your Soil Health Card values (pH, N, P, K) in 'Soil & Fertilizer Intelligence'.\n"
            "2. Apply Nitrogen (Neem-coated Urea) in split doses rather than all at once.\n"
            "3. Mix well-rotted FYM/compost and biofertilizers (PSB/Rhizobium) to improve soil health and lower fertilizer cost."
        )
    elif any(w in q for w in ["weather", "rain", "spray", "irrigat", "मौसम", "पाऊस", "बारिश"]):
        body = (
            f"1. Check the 5-day weather forecast for {loc_text} before spraying or irrigating.\n"
            "2. Skip pesticide spraying if wind is above 18 km/h or rain is expected within 24–48 hours.\n"
            "3. Delay irrigation when good rainfall is forecast to save water and prevent root rot."
        )
    elif any(w in q for w in ["scheme", "pm-kisan", "bima", "insurance", "loan", "योजना", "विमा"]):
        body = (
            "1. Check the 'Government Schemes' page for PM-KISAN, PMFBY Crop Insurance, Soil Health Card, and Kisan Credit Card.\n"
            "2. Keep your Aadhaar, land record (7/12 or Khatauni), and bank passbook linked.\n"
            "3. Always verify final eligibility on the official government portal linked on that page."
        )
    else:
        crops_str = ", ".join(ctx.get("currentCrops") or []) or "your crops"
        body = (
            f"For {crops_str} in {loc_text} ({ctx.get('season', 'current')} season):\n"
            "• Check 'Crop Recommendation' for top profitable crops suited to your climate and water.\n"
            "• Use 'Soil Intelligence' before buying fertilizers.\n"
            "• Use 'AI Mandi & Profit Optimizer' before transporting your harvest to market."
        )

    return {
        "reply": f"{greeting}\n\n{body}\n\n{closing}",
        "language": lang,
        "sourceMode": "VERIFIED_AGRONOMIC_FALLBACK",
        "disclaimer": "Running in verified offline knowledge mode (configure GEMINI_API_KEY or OPENAI_API_KEY in backend/.env for full conversational LLM responses).",
    }
