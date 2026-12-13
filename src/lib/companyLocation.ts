export function companyLocation(city?: string | null, country?: string | null) {
  return [city, country]
    .map(value => value?.trim())
    .filter(value => value && value.toLowerCase() !== 'unknown')
    .join(', ');
}
