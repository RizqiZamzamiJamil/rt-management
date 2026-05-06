export function activeHistory(house) {
    return house?.current_house_resident || house?.currentHouseResident || null;
}

export function activeResident(house) {
    return activeHistory(house)?.resident || null;
}

export function getActiveResidentIds(houses) {
    return new Set(
        houses.map((house) => activeResident(house)?.id).filter(Boolean),
    );
}

export function getBlockOptions(houses) {
    return [...new Set(houses.map((house) => house.block).filter(Boolean))]
        .sort()
        .map((block) => ({ value: block, label: block }));
}

export function getAvailableResidentOptions(residents, houses) {
    const activeIds = getActiveResidentIds(houses);

    return residents
        .filter((resident) => !activeIds.has(resident.id))
        .map((resident) => ({
            value: resident.id,
            label: resident.full_name,
        }));
}

export function getOccupiedHouses(houses) {
    return houses.filter((house) => activeResident(house));
}
