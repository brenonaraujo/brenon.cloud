import { CheckmarkIcon, BoltIcon, CubeIcon, ChartIcon, SettingsIcon, WorkflowIcon, CloudStorageIcon, MapIcon, SunIcon, FuelIcon, GameIcon } from './Icons.js'

const icons = {
  checkmark: CheckmarkIcon,
  bolt: BoltIcon,
  cube: CubeIcon,
  chart: ChartIcon,
  settings: SettingsIcon,
  workflow: WorkflowIcon,
  cloudstorage: CloudStorageIcon,
  map: MapIcon,
  sun: SunIcon,
  fuel: FuelIcon,
  game: GameIcon,
  // legacy PascalCase ids from older mock data
  ShieldCheckIcon: CheckmarkIcon,
  ServerIcon: CubeIcon,
  CubeIcon: CubeIcon,
  ChartBarIcon: ChartIcon,
  ChartLineIcon: ChartIcon,
  CogIcon: SettingsIcon
}

export function serviceIcon(type) {
  return icons[type] ?? icons.cube
}
