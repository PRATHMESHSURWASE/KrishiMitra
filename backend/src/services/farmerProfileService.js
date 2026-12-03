import { FarmerProfile, Farm, User } from '../models/index.js';
import { resolveCoordinates } from '../utils/geo.js';

export async function getFarmerProfile(userId) {
  let profile = await FarmerProfile.findOne({ userId });
  if (!profile) {
    const user = await User.findById(userId);
    if (!user) throw new Error('User not found');
    profile = await FarmerProfile.create({
      userId,
      farmerName: user.name,
      mobile: user.mobile,
      preferredLanguage: user.preferredLanguage,
    });
  }
  const farms = await Farm.find({ userId }).sort({ isPrimary: -1, createdAt: -1 });
  return { profile, farms };
}

export async function updateOnboardingAndProfile(userId, payload) {
  const coords = resolveCoordinates(
    payload.state,
    payload.district,
    payload.coordinates?.lat,
    payload.coordinates?.lng
  );

  const updateData = {
    ...(payload.farmerName && { farmerName: payload.farmerName }),
    ...(payload.preferredLanguage && { preferredLanguage: payload.preferredLanguage }),
    ...(payload.state !== undefined && { state: payload.state }),
    ...(payload.district !== undefined && { district: payload.district }),
    ...(payload.village !== undefined && { village: payload.village }),
    coordinates: { lat: coords.lat, lng: coords.lng },
    ...(payload.totalLandArea !== undefined && { totalLandArea: Number(payload.totalLandArea) || 0 }),
    ...(payload.landAreaUnit && { landAreaUnit: payload.landAreaUnit }),
    ...(payload.soilType && { soilType: payload.soilType }),
    ...(payload.irrigationAvailability && { irrigationAvailability: payload.irrigationAvailability }),
    ...(payload.waterSource && { waterSource: payload.waterSource }),
    ...(Array.isArray(payload.currentCrops) && { currentCrops: payload.currentCrops }),
    ...(payload.farmingSeason && { farmingSeason: payload.farmingSeason }),
    ...(Array.isArray(payload.favoriteCommodities) && { favoriteCommodities: payload.favoriteCommodities }),
    ...(Array.isArray(payload.favoriteMarkets) && { favoriteMarkets: payload.favoriteMarkets }),
  };

  const profile = await FarmerProfile.findOneAndUpdate(
    { userId },
    { $set: updateData },
    { new: true, upsert: true }
  );

  const userUpdate = {};
  if (payload.farmerName) userUpdate.name = payload.farmerName;
  if (payload.preferredLanguage) userUpdate.preferredLanguage = payload.preferredLanguage;
  if (payload.markOnboardingComplete) userUpdate.onboardingCompleted = true;

  if (Object.keys(userUpdate).length > 0) {
    await User.findByIdAndUpdate(userId, { $set: userUpdate });
  }

  // Create primary farm automatically during onboarding if user has no farms yet and provided area/state
  const existingFarms = await Farm.countDocuments({ userId });
  if (existingFarms === 0 && payload.state && payload.district) {
    await Farm.create({
      userId,
      name: payload.farmName || `${payload.village || payload.district} Main Plot`,
      state: payload.state,
      district: payload.district,
      village: payload.village || '',
      coordinates: { lat: coords.lat, lng: coords.lng },
      area: Number(payload.totalLandArea) > 0 ? Number(payload.totalLandArea) : 2,
      areaUnit: payload.landAreaUnit || 'acre',
      soilType: payload.soilType || 'Unknown',
      irrigationAvailability:
        ['Full', 'Partial', 'Rainfed'].includes(payload.irrigationAvailability)
          ? payload.irrigationAvailability
          : 'Partial',
      waterSource: payload.waterSource || 'Borewell',
      currentCrops: Array.isArray(payload.currentCrops) ? payload.currentCrops : [],
      farmingSeason:
        ['Kharif', 'Rabi', 'Zaid', 'Perennial'].includes(payload.farmingSeason)
          ? payload.farmingSeason
          : 'Kharif',
      isPrimary: true,
    });
  }

  const farms = await Farm.find({ userId }).sort({ isPrimary: -1, createdAt: -1 });
  return { profile, farms };
}

export async function addFarm(userId, payload) {
  const coords = resolveCoordinates(
    payload.state,
    payload.district,
    Number(payload.coordinates?.lat),
    Number(payload.coordinates?.lng)
  );
  if (payload.isPrimary) {
    await Farm.updateMany({ userId }, { $set: { isPrimary: false } });
  }
  return Farm.create({
    userId,
    name: payload.name,
    state: payload.state,
    district: payload.district,
    village: payload.village || '',
    coordinates: { lat: coords.lat, lng: coords.lng },
    area: Number(payload.area),
    areaUnit: payload.areaUnit || 'acre',
    soilType: payload.soilType || 'Unknown',
    irrigationAvailability: payload.irrigationAvailability || 'Partial',
    waterSource: payload.waterSource || 'Borewell',
    currentCrops: Array.isArray(payload.currentCrops) ? payload.currentCrops : [],
    farmingSeason: payload.farmingSeason || 'Kharif',
    isPrimary: Boolean(payload.isPrimary),
  });
}

export async function deleteFarm(userId, farmId) {
  const deleted = await Farm.findOneAndDelete({ _id: farmId, userId });
  if (!deleted) {
    const err = new Error('Farm plot not found.');
    err.statusCode = 404;
    throw err;
  }
  return deleted;
}
