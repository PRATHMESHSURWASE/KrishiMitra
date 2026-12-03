from io import BytesIO
import numpy as np
from PIL import Image

CROP_DISEASE_KB = {
    "Tomato": {
        "fungal_spot": {
            "disease": "Suspected Early Blight (Alternaria solani)",
            "symptoms": ["Concentric dark brown rings ('target spots') on older lower leaves", "Yellow halo surrounding leaf lesions"],
            "causes": ["Warm humid weather (24–29°C)", "Water splash from soil onto lower leaves"],
            "preventive": ["Remove heavily infected lower leaves", "Use drip irrigation instead of overhead watering", "Apply clean straw mulch"],
            "treatments": ["Consult your local KVK/agriculture officer for a suitable copper or mancozeb-based protective spray per label guidance."],
            "organic": ["Prune infected leaves and spray diluted neem extract / Trichoderma bio-fungicide preventively."],
        },
        "yellow_chlorosis": {
            "disease": "Suspected Tomato Leaf Curl / Nutrient Chlorosis",
            "symptoms": ["Upward curling and yellowing of young leaves", "Stunted shoot growth"],
            "causes": ["Whitefly-transmitted begomovirus OR Magnesium/Nitrogen deficiency"],
            "preventive": ["Install yellow sticky traps (10–12/acre) for whitefly monitoring", "Uproot severely viral-infected plants early"],
            "treatments": ["Confirm whether viral (whitefly vector) vs nutrient chlorosis with a local agronomist; chemical sprays do not cure viruses directly."],
            "organic": ["Neem seed kernel extract (NSKE) spray to deter whiteflies; balanced compost feeding."],
        },
    },
    "Potato": {
        "fungal_spot": {
            "disease": "Suspected Late Blight / Early Blight",
            "symptoms": ["Water-soaked dark green to brown-black lesions on leaves", "White powdery growth on leaf underside in humid mornings"],
            "causes": ["Cool, cloudy, high-humidity weather (>80% RH)", "Fungal/oomycete spore spread via wind and dew"],
            "preventive": ["Ensure proper ridge drainage", "Avoid late-evening irrigation during foggy weather", "Plant certified disease-free seed tubers"],
            "treatments": ["Urgently consult your district KVK or agriculture officer — Late Blight spreads rapidly in cool damp weather."],
            "organic": ["Remove initial infected foci plants carefully in a bag; avoid touching healthy plants afterward."],
        },
        "yellow_chlorosis": {
            "disease": "Suspected Potato Viral Mosaic / Nutrient Deficiency",
            "symptoms": ["Mottled light-green and yellow patches on foliage"],
            "causes": ["Aphid-spread virus or Nitrogen/Potassium imbalance"],
            "preventive": ["Rogue out infected plants early", "Control aphids using yellow sticky traps"],
            "treatments": ["Verify with local soil test or agriculture extension officer before applying sprays."],
            "organic": ["Apply well-decomposed vermicompost and neem-oil vector deterrence."],
        },
    },
    "Onion": {
        "fungal_spot": {
            "disease": "Suspected Purple Blotch (Alternaria porri)",
            "symptoms": ["Small sunken whitish flecks turning into purplish-brown lesions with yellow margins", "Tip die-back on tubular leaves"],
            "causes": ["High relative humidity with thrips feeding wounds", "Dense planting reducing airflow"],
            "preventive": ["Maintain wider spacing and raised beds", "Monitor and manage onion thrips early"],
            "treatments": ["Consult KVK for validated fungicide + sticker guidance suited to onion leaves."],
            "organic": ["Blue sticky traps for thrips monitoring; Trichoderma viride soil enrichment."],
        },
        "yellow_chlorosis": {
            "disease": "Suspected Stemphylium Tip Burn / Thrips Injury",
            "symptoms": ["Silvery streaks or yellowing starting from leaf tips"],
            "causes": ["Onion thrips rasping sap or moisture/sulphur stress"],
            "preventive": ["Irrigate consistently via drip or light furrows", "Avoid excessive nitrogen"],
            "treatments": ["Check leaf sheaths with a magnifying glass for tiny yellow thrips and consult local agri advisor."],
            "organic": ["Sprinkle neem cake during land prep and spray neem formulation if thrips are confirmed."],
        },
    },
    "Rice": {
        "fungal_spot": {
            "disease": "Suspected Rice Blast / Brown Spot",
            "symptoms": ["Spindle-shaped lesions with grey centers and brown margins on leaves"],
            "causes": ["Excess nitrogen fertilizer, cloudy humid nights, and morning dew"],
            "preventive": ["Apply Nitrogen in split doses; avoid excess Urea", "Maintain clean bunds free of weed hosts"],
            "treatments": ["Show affected leaves to your local agriculture officer to distinguish Blast from Bacterial Leaf Blight (which needs different care)."],
            "organic": ["Pseudomonas fluorescens seed/foliar biocontrol as recommended by state university."],
        },
        "yellow_chlorosis": {
            "disease": "Suspected Nitrogen / Zinc Deficiency (Khaira) or Tungro",
            "symptoms": ["Uniform yellowing of older leaves or rusty-brown spots with stunted tillering"],
            "causes": ["Low available Nitrogen/Zinc in flooded paddy soils"],
            "preventive": ["Check Soil Health Card for Zinc status"],
            "treatments": ["Verify Zinc deficiency locally before applying Zinc Sulphate."],
            "organic": ["Incorporate green manure (Dhaincha) and Azolla in paddy fields."],
        },
    },
    "Wheat": {
        "fungal_spot": {
            "disease": "Suspected Wheat Rust (Yellow / Brown Rust)",
            "symptoms": ["Yellow-orange or rusty-brown pustules arranged in stripes or scattered on leaf blades"],
            "causes": ["Cool moist winds carrying rust spores"],
            "preventive": ["Grow rust-resistant wheat varieties recommended for your zone", "Inspect fields weekly in Jan–Feb"],
            "treatments": ["Report rust pustules promptly to your nearest KVK for zone-approved management."],
            "organic": ["Balanced nutrition and avoiding late excess irrigation."],
        },
        "yellow_chlorosis": {
            "disease": "Suspected Nitrogen Deficiency or Waterlogging Stress",
            "symptoms": ["Yellowing starting from lower leaf tips"],
            "causes": ["Nitrogen shortage or temporary water stagnation after irrigation"],
            "preventive": ["Drain excess standing water quickly", "Follow split Urea timing"],
            "treatments": ["Check soil moisture and Soil Health Card before top-dressing."],
            "organic": ["Supplement basal FYM/compost before sowing."],
        },
    },
}


def analyze_leaf_image(image_bytes: bytes, selected_crop: str) -> dict:
    try:
        img = Image.open(BytesIO(image_bytes)).convert("RGB")
    except Exception:
        return {
            "identifiedCrop": selected_crop,
            "possibleDisease": "Unreadable Image File",
            "confidenceScore": 0.0,
            "isUncertain": True,
            "diagnosisStatus": "UNCERTAIN_REQUIRES_INSPECTION",
            "symptoms": ["The uploaded file could not be decoded as a valid image."],
            "possibleCauses": ["Corrupted or unsupported image format."],
            "severityEstimate": "Unknown",
            "preventiveMeasures": ["Upload a clear JPEG or PNG photo taken in daylight."],
            "suggestedTreatments": ["Retake the photo close-up on a single leaf."],
            "organicTreatments": [],
            "whenToConsultExpert": "Always consult a KVK expert if symptoms spread rapidly.",
            "safetyInstructions": "Never apply chemical sprays without confirming the exact pest or disease.",
        }

    # Resize for fast, deterministic leaf color & lesion pixel analysis
    img_small = img.resize((224, 224))
    arr = np.asarray(img_small, dtype=np.float32) / 255.0
    r, g, b = arr[:, :, 0], arr[:, :, 1], arr[:, :, 2]

    brightness = float(np.mean((r + g + b) / 3.0))
    # Healthy green index: green noticeably higher than red and blue
    green_mask = (g > r * 1.08) & (g > b * 1.12) & (g > 0.20)
    green_ratio = float(np.mean(green_mask))

    # Yellowing / chlorosis: high R and G, lower B
    yellow_mask = (r > 0.48) & (g > 0.45) & (b < 0.35) & (np.abs(r - g) < 0.22)
    yellow_ratio = float(np.mean(yellow_mask))

    # Necrotic brown/dark spots: R > G > B in mid-low range or dark spots on leaf
    brown_mask = (r > g * 1.05) & (r > b * 1.25) & (r < 0.72) & (g < 0.55)
    brown_ratio = float(np.mean(brown_mask))

    # Check if image actually appears to contain plant/foliage colors
    foliage_presence = green_ratio + yellow_ratio + brown_ratio
    if brightness < 0.12 or brightness > 0.94 or foliage_presence < 0.14:
        return {
            "identifiedCrop": f"{selected_crop} (Unverified — low leaf visibility)",
            "possibleDisease": "Uncertain / Unrecognized Leaf Image",
            "confidenceScore": 0.28,
            "isUncertain": True,
            "diagnosisStatus": "UNCERTAIN_REQUIRES_INSPECTION",
            "symptoms": [
                "The image appears too dark, overexposed, blurry, or does not clearly show plant foliage."
            ],
            "possibleCauses": [
                "Background clutter, shadow, or non-leaf subject in frame."
            ],
            "severityEstimate": "Unknown",
            "preventiveMeasures": [
                "Place one affected leaf against a plain background in bright natural daylight.",
                "Ensure both healthy and spotted areas are sharp and in focus.",
            ],
            "suggestedTreatments": [
                "Please retake the photo or consult your local agricultural extension worker before taking action."
            ],
            "organicTreatments": ["No treatment recommended until a clear leaf image or physical inspection confirms an issue."],
            "whenToConsultExpert": "If plants are wilting or showing spots across multiple rows, take physical leaf samples to your nearest Krishi Vigyan Kendra.",
            "safetyInstructions": "Do NOT spray pesticides based on an uncertain image result.",
        }

    # Determine dominant visual indicator
    crop_kb = CROP_DISEASE_KB.get(selected_crop)
    if brown_ratio > 0.14 and brown_ratio >= yellow_ratio * 0.8:
        pattern = "fungal_spot"
        severity = "High" if brown_ratio > 0.30 else "Moderate"
        confidence = min(0.84, 0.56 + brown_ratio * 0.9)
    elif yellow_ratio > 0.16:
        pattern = "yellow_chlorosis"
        severity = "Moderate" if yellow_ratio > 0.28 else "Low"
        confidence = min(0.80, 0.54 + yellow_ratio * 0.85)
    elif green_ratio > 0.45 and brown_ratio < 0.08 and yellow_ratio < 0.10:
        return {
            "identifiedCrop": selected_crop,
            "possibleDisease": "No Strong Visual Disease Pattern Detected (Likely Healthy Foliage)",
            "confidenceScore": round(min(0.86, 0.62 + green_ratio * 0.35), 2),
            "isUncertain": False,
            "diagnosisStatus": "LIKELY_HEALTHY",
            "symptoms": ["Predominantly healthy green leaf coloration with minimal necrotic spotting."],
            "possibleCauses": ["Normal healthy crop canopy; subtle early pests (underside mites/thrips) can still exist."],
            "severityEstimate": "Low",
            "preventiveMeasures": [
                "Inspect leaf undersides weekly for early insect eggs or fungal spores.",
                "Maintain balanced Soil Health Card nutrition and avoid over-irrigation.",
            ],
            "suggestedTreatments": ["No chemical spray needed based on this image."],
            "organicTreatments": ["Continue preventive crop hygiene and field scouting."],
            "whenToConsultExpert": "Consult a specialist if you observe root rot, stem borers, or wilting not visible on upper leaves.",
            "safetyInstructions": "Avoid unnecessary preventive pesticide sprays to protect beneficial pollinators and reduce cost.",
        }
    else:
        pattern = "fungal_spot"
        severity = "Low"
        confidence = 0.46

    is_uncertain = confidence < 0.58

    if crop_kb and pattern in crop_kb:
        entry = crop_kb[pattern]
        disease_name = entry["disease"]
        symptoms = entry["symptoms"]
        causes = entry["causes"]
        preventive = entry["preventive"]
        treatments = entry["treatments"]
        organic = entry["organic"]
    else:
        disease_name = (
            f"Suspected Fungal / Bacterial Leaf Spot in {selected_crop}"
            if pattern == "fungal_spot"
            else f"Suspected Chlorosis / Nutrient or Viral Stress in {selected_crop}"
        )
        symptoms = [
            f"Detected ~{int(brown_ratio*100)}% brownish lesion area and ~{int(yellow_ratio*100)}% chlorotic yellowing on leaf."
        ]
        causes = ["Fungal/bacterial leaf infection, sucking pest damage, or micronutrient deficiency."]
        preventive = [
            "Remove severely affected leaves from the field.",
            "Avoid overhead irrigation late in the afternoon.",
            "Ensure balanced NPK + micronutrients per Soil Health Card.",
        ]
        treatments = [
            f"Visual screening cannot replace lab confirmation. Show this leaf to your nearest KVK or agriculture officer for approved {selected_crop} crop-protection guidance."
        ]
        organic = [
            "Neem oil formulation (only after confirming pest/fungal issue locally) and Trichoderma compost enrichment."
        ]

    return {
        "identifiedCrop": selected_crop,
        "possibleDisease": disease_name,
        "confidenceScore": round(float(confidence), 2),
        "isUncertain": is_uncertain,
        "diagnosisStatus": "UNCERTAIN_REQUIRES_INSPECTION" if is_uncertain else "SUSPECTED_DISEASE",
        "symptoms": symptoms,
        "possibleCauses": causes,
        "severityEstimate": severity,
        "preventiveMeasures": preventive,
        "suggestedTreatments": treatments,
        "organicTreatments": organic,
        "whenToConsultExpert": "Consult your district Krishi Vigyan Kendra (KVK) or call Kisan Call Centre (1800-180-1551) if lesions spread across more than 10–15% of the crop or before purchasing chemical pesticides.",
        "safetyInstructions": "Visual AI screening gives a SUSPECTED indication, NOT a confirmed laboratory diagnosis. Always wear protective gloves/mask when handling sprays and follow official label dosages.",
    }
