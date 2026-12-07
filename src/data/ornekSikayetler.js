// "Örnek veri yükle" butonunun eklediği kayıtlar.
// Bu metinler gerçek NHTSA kayıtları DEĞİLDİR; NHTSA şikayetlerinin üslubuna
// benzetilerek uygulamayı denemek için yazıldı. Her sistemden bir örnek var.
// Kayıtlar kaynak: 'ornek' ile eklenir ve tabloda "örnek" etiketiyle görünür.
// "elektrikli" alanı burada yazılmaz; yüklenirken elektrikliMi() ile hesaplanır.

export const ORNEK_SIKAYETLER = [
  {
    metin:
      'While driving at approximately 45 mph the engine suddenly stalled and the check engine light illuminated. The vehicle restarted only after several attempts. The dealer replaced the camshaft position sensor but the stalling recurred two weeks later.',
    marka: 'FORD',
    model: 'F-150',
    modelYili: 2018,
    sistem: 'ENGINE',
  },
  {
    metin:
      'The CVT transmission shudders and hesitates when accelerating from a stop. At highway speed the RPM rises without any increase in speed. The dealer said the transmission fluid was burnt and recommended replacing the transmission.',
    marka: 'NISSAN',
    model: 'ALTIMA',
    modelYili: 2016,
    sistem: 'POWER TRAIN',
  },
  {
    metin:
      'The center touchscreen went black while driving, which disabled the speedometer display, turn signal indicators and climate controls. The screen rebooted after about two minutes. This has happened four times.',
    marka: 'TESLA',
    model: 'MODEL 3',
    modelYili: 2021,
    sistem: 'ELECTRICAL SYSTEM',
  },
  {
    metin:
      'The power steering assist failed without warning while making a left turn, making the steering wheel extremely difficult to turn. A service power steering message appeared on the dash.',
    marka: 'CHEVROLET',
    model: 'EQUINOX',
    modelYili: 2017,
    sistem: 'STEERING',
  },
  {
    metin:
      'The passenger airbag off indicator stays on even when an adult is seated in the front passenger seat. The dealer recalibrated the occupant classification sensor but the problem continues.',
    marka: 'HYUNDAI',
    model: 'IONIQ 5',
    modelYili: 2023,
    sistem: 'AIR BAGS',
  },
  {
    metin: 'The brake pedal went to the floor at a red light and the car did not stop in time.',
    marka: 'TOYOTA',
    model: 'CAMRY',
    modelYili: 2019,
    sistem: 'SERVICE BRAKES',
  },
  {
    metin:
      'The frame has severe rust and corrosion near the rear control arm mounts. A mechanic stated the frame is no longer structurally safe and the vehicle should not be driven.',
    marka: 'JEEP',
    model: 'WRANGLER',
    modelYili: 2020,
    sistem: 'STRUCTURE',
  },
  {
    metin:
      'While driving on the highway the vehicle suddenly lost propulsion power and displayed a message to pull over safely. The high voltage battery contactor was replaced by the dealer.',
    marka: 'FORD',
    model: 'MUSTANG MACH-E',
    modelYili: 2022,
    sistem: 'FUEL/PROPULSION SYSTEM',
  },
  {
    metin:
      'The windshield wipers stopped working during heavy rain on the interstate and I could not see the road. The wiper motor was found to be faulty.',
    marka: 'SUBARU',
    model: 'OUTBACK',
    modelYili: 2015,
    sistem: 'VISIBILITY/WIPER',
  },
  {
    metin:
      'Both low beam headlights failed at the same time while driving at night, leaving no forward illumination. The headlight bulb connectors were melted.',
    marka: 'KIA',
    model: 'SORENTO',
    modelYili: 2018,
    sistem: 'EXTERIOR LIGHTING',
  },
]
