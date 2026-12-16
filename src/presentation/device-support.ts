type DeviceNavigator = Pick<Navigator, 'userAgent' | 'platform' | 'maxTouchPoints'> & {
  userAgentData?: { mobile: boolean };
};

export function isMobileDevice(device: DeviceNavigator): boolean {
  return device.userAgentData?.mobile === true
    || /Android|iPhone|iPad|iPod|Mobile|Silk|Kindle|BlackBerry|IEMobile|Opera Mini/i.test(device.userAgent)
    || device.platform === 'MacIntel' && device.maxTouchPoints > 1;
}
