const STARTER_DISTROS = [
  {
    name: "Ubuntu",
    base: "Debian",
    desktop: "GNOME",
    minRam: 4,
    minStorage: 25,
    difficulty: 1,
    useCases: "general,development,server",
    description:
      "The world's most popular Linux distro, built on Debian with a polished GNOME desktop. Long-term support releases, a huge community, and wide hardware support make it a safe first choice.",
  },
  {
    name: "Linux Mint",
    base: "Ubuntu",
    desktop: "Cinnamon",
    minRam: 2,
    minStorage: 15,
    difficulty: 1,
    useCases: "general,old-hardware",
    description:
      "A friendly, Windows-like desktop built on Ubuntu with the classic Cinnamon interface. It runs smoothly on modest hardware and works out of the box with media codecs included.",
  },
  {
    name: "Zorin OS",
    base: "Ubuntu",
    desktop: "GNOME",
    minRam: 2,
    minStorage: 15,
    difficulty: 1,
    useCases: "general",
    description:
      "An Ubuntu-based distro designed to look and feel familiar to Windows and macOS users. Its polished layouts and easy app installs make switching painless.",
  },
  {
    name: "Pop!_OS",
    base: "Ubuntu",
    desktop: "COSMIC",
    minRam: 4,
    minStorage: 20,
    difficulty: 1,
    useCases: "gaming,development,creative",
    description:
      "An Ubuntu-based distro from System76 with excellent NVIDIA support and built-in tiling window management. A favorite among gamers, developers, and creators.",
  },
  {
    name: "Fedora Workstation",
    base: "Fedora",
    desktop: "GNOME",
    minRam: 4,
    minStorage: 20,
    difficulty: 2,
    useCases: "development,general",
    description:
      "A cutting-edge community distro sponsored by Red Hat that ships recent software on a clean GNOME desktop. Great for developers who want new tools without giving up stability.",
  },
  {
    name: "Debian",
    base: "Debian",
    desktop: "GNOME",
    minRam: 2,
    minStorage: 10,
    difficulty: 2,
    useCases: "server,general,old-hardware",
    description:
      "One of the oldest and most stable distros, and the foundation of Ubuntu and many others. Ideal for servers, older machines, and people who value reliability over new features.",
  },
  {
    name: "Manjaro",
    base: "Arch",
    desktop: "KDE Plasma",
    minRam: 4,
    minStorage: 30,
    difficulty: 2,
    useCases: "gaming,general",
    description:
      "An Arch-based distro with a friendly graphical installer and rolling releases. You get Arch's fresh software and the AUR without the manual setup.",
  },
  {
    name: "Arch Linux",
    base: "Arch",
    desktop: "None (choose your own)",
    minRam: 2,
    minStorage: 20,
    difficulty: 3,
    useCases: "development,gaming,creative",
    description:
      "A minimalist rolling-release distro where you build your system piece by piece. Demanding to set up, but unmatched in flexibility and backed by the superb Arch Wiki.",
  },
  {
    name: "openSUSE Tumbleweed",
    base: "SUSE",
    desktop: "KDE Plasma",
    minRam: 4,
    minStorage: 40,
    difficulty: 2,
    useCases: "development,server",
    description:
      "A tested rolling release with the powerful YaST tools and automatic snapshots for easy rollbacks. Great for developers who want fresh software with a safety net.",
  },
  {
    name: "Lubuntu",
    base: "Ubuntu",
    desktop: "LXQt",
    minRam: 1,
    minStorage: 10,
    difficulty: 1,
    useCases: "old-hardware,general",
    description:
      "An ultra-lightweight Ubuntu flavor using the LXQt desktop. It breathes new life into old laptops and low-spec PCs while staying simple to use.",
  },
  {
    name: "Kali Linux",
    base: "Debian",
    desktop: "Xfce",
    minRam: 2,
    minStorage: 20,
    difficulty: 3,
    useCases: "privacy",
    description:
      "A Debian-based distro packed with security and penetration-testing tools. Built for professionals and learners, not as a beginner-friendly daily driver.",
  },
  {
    name: "Tails",
    base: "Debian",
    desktop: "GNOME",
    minRam: 2,
    minStorage: 8,
    difficulty: 2,
    useCases: "privacy",
    description:
      "A portable, privacy-focused live system that routes all traffic through Tor and leaves no trace on the computer. Boot it from a USB stick when anonymity matters.",
  },
];

module.exports = { STARTER_DISTROS };