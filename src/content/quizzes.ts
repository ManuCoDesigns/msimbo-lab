/**
 * Notes and quizzes for the theory sub-strands of Grade 10 (Strands 1.0 and 2.0).
 * Quizzes are formative: they are marked on the device and the best score counts.
 */
export interface QuizQuestion {
  id: string
  prompt: string
  options: string[]
  /** index into options */
  answer: number
  explain: string
}

export interface TheoryContent {
  notes: string
  questions: QuizQuestion[]
}

export const quizCode = (subCode: string) => `CS10.${subCode}-Q`

export const theory: Record<string, TheoryContent> = {
  '1.1': {
    notes: `**Early devices.** People calculated with the abacus, then Napier's bones (1617) and mechanical calculators such as Pascal's Pascaline (1642) and Leibniz's stepped reckoner. Charles Babbage designed the Difference Engine and the **Analytical Engine**, the first design for a general-purpose programmable computer. Ada Lovelace wrote what is seen as the first program for it.

**Generations of computers**

| Generation | Years (about) | Technology | Example |
| --- | --- | --- | --- |
| First | 1940–1956 | Vacuum tubes | ENIAC, UNIVAC |
| Second | 1956–1963 | Transistors | IBM 1401 |
| Third | 1964–1971 | Integrated circuits | IBM System/360 |
| Fourth | 1971–present | Microprocessors (VLSI) | Personal computers |
| Fifth | present and beyond | Artificial intelligence, parallel processing | AI systems |

**Classification.** By *size*: supercomputers, mainframes, minicomputers and microcomputers. By *purpose*: general-purpose or special-purpose. By *functionality*: analog (continuous data), digital (discrete data) and hybrid (both).`,
    questions: [
      { id: 'q1', prompt: 'Which technology did first-generation computers use?', options: ['Transistors', 'Vacuum tubes', 'Integrated circuits', 'Microprocessors'], answer: 1, explain: 'First-generation computers such as ENIAC used thousands of vacuum tubes, which were large, hot and unreliable.' },
      { id: 'q2', prompt: 'Who designed the Analytical Engine?', options: ['Blaise Pascal', 'John Napier', 'Charles Babbage', 'Alan Turing'], answer: 2, explain: 'Charles Babbage designed the Analytical Engine in the 1830s, the first design for a programmable computer.' },
      { id: 'q3', prompt: 'The microprocessor is the main technology of which generation?', options: ['Second', 'Third', 'Fourth', 'Fifth'], answer: 2, explain: 'Fourth-generation computers (from about 1971) put the whole CPU on one microprocessor chip.' },
      { id: 'q4', prompt: 'A computer that processes both continuous and discrete data is called:', options: ['Analog', 'Digital', 'Hybrid', 'Mainframe'], answer: 2, explain: 'Hybrid computers combine analog (continuous) and digital (discrete) processing, for example in hospital monitoring equipment.' },
      { id: 'q5', prompt: 'Which type of computer is best suited to national weather forecasting?', options: ['Microcomputer', 'Minicomputer', 'Supercomputer', 'Laptop'], answer: 2, explain: 'Supercomputers are the fastest computers and handle huge calculations such as weather models.' },
    ],
  },
  '1.2': {
    notes: `The **von Neumann architecture** stores both program instructions and data in the same memory: the *stored-program concept*. Its main parts are:

- **CPU**: the control unit (CU), arithmetic and logic unit (ALU) and registers
- **Main memory**: holds the running program and its data
- **Input and output** devices
- **Buses** that carry signals between them:
    - the **data bus** carries data, in both directions
    - the **address bus** carries the memory address to read or write, from the CPU only
    - the **control bus** carries control signals such as read, write and clock

Because instructions and data share one bus, the CPU often waits for memory. This is the **von Neumann bottleneck**. The **Harvard architecture** keeps instructions and data in separate memories with separate pathways, so both can be fetched at once.`,
    questions: [
      { id: 'q1', prompt: 'The stored-program concept is associated with:', options: ['Harvard architecture', 'Von Neumann architecture', 'Client-server architecture', 'Cloud computing'], answer: 1, explain: 'In the von Neumann architecture, instructions and data are stored together in the same memory.' },
      { id: 'q2', prompt: 'Which bus carries the location in memory that the CPU wants to read from?', options: ['Data bus', 'Address bus', 'Control bus', 'USB'], answer: 1, explain: 'The address bus carries memory addresses from the CPU to memory.' },
      { id: 'q3', prompt: 'Which bus carries data in both directions between the CPU and memory?', options: ['Address bus', 'Control bus', 'Data bus', 'Expansion bus'], answer: 2, explain: 'The data bus is bidirectional: data travels to and from the CPU.' },
      { id: 'q4', prompt: 'How does the Harvard architecture differ from von Neumann?', options: ['It has no memory', 'It uses separate memories and pathways for instructions and data', 'It has no CPU', 'It stores data on paper tape'], answer: 1, explain: 'Separate instruction and data memories let the CPU fetch an instruction and data at the same time.' },
      { id: 'q5', prompt: 'The von Neumann bottleneck is caused by:', options: ['Too many input devices', 'A slow keyboard', 'Instructions and data sharing one bus to memory', 'Lack of an operating system'], answer: 2, explain: 'The shared bus limits how fast instructions and data can move between the CPU and memory.' },
    ],
  },
  '1.3': {
    notes: `**Input devices** send data into the computer: keyboard, mouse, scanner, microphone, webcam, barcode reader, and special readers:

- **OMR** (optical mark recognition) reads pencil marks, such as multiple-choice answer sheets
- **OCR** (optical character recognition) turns printed text into editable text
- **MICR** (magnetic ink character recognition) reads the magnetic numbers on bank cheques

**Output devices** present results: monitors, speakers, projectors, plotters (large drawings) and printers. **Impact printers** such as dot-matrix printers strike an inked ribbon and can print carbon copies. **Non-impact printers** such as laser and inkjet printers are quieter and print better quality.

Some devices do both, such as a **touch screen**.`,
    questions: [
      { id: 'q1', prompt: 'Which device is used to mark multiple-choice answer sheets?', options: ['OCR', 'OMR', 'MICR', 'Plotter'], answer: 1, explain: 'An optical mark reader detects the shaded boxes on answer sheets.' },
      { id: 'q2', prompt: 'Banks read the numbers printed at the bottom of cheques using:', options: ['MICR', 'Barcode reader', 'Webcam', 'Scanner'], answer: 0, explain: 'Cheque numbers are printed in magnetic ink and read by a MICR reader, which is hard to forge.' },
      { id: 'q3', prompt: 'Which device is both an input and an output device?', options: ['Keyboard', 'Printer', 'Touch screen', 'Speaker'], answer: 2, explain: 'A touch screen displays output and accepts touch as input.' },
      { id: 'q4', prompt: 'Which of these is an impact printer?', options: ['Laser printer', 'Inkjet printer', 'Dot-matrix printer', 'Thermal printer'], answer: 2, explain: 'A dot-matrix printer strikes pins against an inked ribbon.' },
      { id: 'q5', prompt: 'An engineer needs to print large building plans. The best device is a:', options: ['Plotter', 'Dot-matrix printer', 'Projector', 'Scanner'], answer: 0, explain: 'Plotters produce large, precise drawings such as plans and maps.' },
    ],
  },
  '1.4': {
    notes: `**Primary storage** is directly used by the CPU:

- **RAM** holds running programs and data. It is **volatile**: its contents are lost when power goes off.
- **ROM** holds permanent instructions such as the start-up firmware (BIOS/UEFI). It is **non-volatile**.
- **Cache** is small, very fast memory close to the CPU that keeps frequently used data.

**Secondary storage** keeps data permanently: hard disks (magnetic), solid-state drives and flash disks (flash memory), memory cards, and optical discs (CD, DVD, Blu-ray).

**Units:** 1 byte = 8 bits; 1 KB = 1024 bytes; 1 MB = 1024 KB; 1 GB = 1024 MB; 1 TB = 1024 GB.`,
    questions: [
      { id: 'q1', prompt: 'Which memory loses its contents when the computer is switched off?', options: ['ROM', 'RAM', 'Hard disk', 'Flash disk'], answer: 1, explain: 'RAM is volatile: it needs power to keep its contents.' },
      { id: 'q2', prompt: 'The start-up firmware (BIOS) is stored in:', options: ['RAM', 'Cache', 'ROM', 'DVD'], answer: 2, explain: 'ROM is non-volatile, so the start-up instructions are there every time the computer is switched on.' },
      { id: 'q3', prompt: 'How many bits make one byte?', options: ['4', '8', '16', '1024'], answer: 1, explain: 'One byte is 8 bits.' },
      { id: 'q4', prompt: 'Which of these is optical storage?', options: ['Hard disk', 'Flash disk', 'DVD', 'RAM'], answer: 2, explain: 'CDs, DVDs and Blu-ray discs are read and written with a laser.' },
      { id: 'q5', prompt: 'Which storage is fastest for the CPU to reach?', options: ['Cache', 'Hard disk', 'DVD', 'Flash disk'], answer: 0, explain: 'Cache sits on or very close to the CPU and is much faster than secondary storage.' },
    ],
  },
  '1.5': {
    notes: `The **central processing unit (CPU)** carries out instructions. Its parts:

- **Control unit (CU)**: fetches and decodes instructions and directs the other parts
- **Arithmetic and logic unit (ALU)**: does calculations (+, −, ×, ÷) and logical comparisons (>, <, =, AND, OR)
- **Registers**: tiny, very fast storage inside the CPU
    - **Program counter (PC)**: address of the next instruction
    - **Instruction register (IR)**: the instruction being carried out
    - **MAR**: the memory address being used; **MDR/MBR**: the data read from or written to memory
    - **Accumulator**: holds results from the ALU

The CPU repeats the **fetch–decode–execute cycle**. Clock speed is measured in hertz (today in GHz). More **cores** let a CPU work on several tasks at once.`,
    questions: [
      { id: 'q1', prompt: 'Which register holds the address of the next instruction?', options: ['Accumulator', 'Program counter', 'Instruction register', 'MDR'], answer: 1, explain: 'The program counter points to the next instruction and moves on after each fetch.' },
      { id: 'q2', prompt: 'Comparing whether A is greater than B is done by the:', options: ['Control unit', 'ALU', 'Program counter', 'Hard disk'], answer: 1, explain: 'The ALU does arithmetic and logical comparisons.' },
      { id: 'q3', prompt: 'Which part of the CPU decodes instructions and directs the other parts?', options: ['ALU', 'Cache', 'Control unit', 'RAM'], answer: 2, explain: 'The control unit fetches, decodes and coordinates.' },
      { id: 'q4', prompt: 'CPU clock speed is measured in:', options: ['Bytes', 'Hertz', 'Pixels', 'Watts'], answer: 1, explain: 'Clock speed is cycles per second, in hertz; modern CPUs run at several gigahertz (GHz).' },
      { id: 'q5', prompt: 'In the machine cycle, which stage comes straight after fetch?', options: ['Execute', 'Store', 'Decode', 'Boot'], answer: 2, explain: 'The cycle is fetch, then decode, then execute.' },
    ],
  },
  '1.6': {
    notes: `An **operating system (OS)** manages the computer's hardware and software and lets people use it. Examples: Windows, Linux, macOS, Android.

**Functions**

- **Process management**: starts, schedules and stops programs
- **Memory management**: gives RAM to programs and takes it back
- **File management**: creates, names, stores and organises files and folders
- **Device management**: controls hardware through **device drivers**
- **Security**: user accounts, passwords and permissions
- **User interface**: a graphical user interface (GUI) with windows and icons, or a command-line interface (CLI)

**Types:** single-user, multi-user, multitasking, and **real-time** systems that must respond immediately, such as in aircraft or medical machines.`,
    questions: [
      { id: 'q1', prompt: 'Which of these is an operating system?', options: ['Microsoft Word', 'Linux', 'Google Chrome', 'Excel'], answer: 1, explain: 'Linux is an operating system; the others are application programs.' },
      { id: 'q2', prompt: 'Software that lets the OS communicate with a printer is a:', options: ['Device driver', 'Compiler', 'Spreadsheet', 'Virus'], answer: 0, explain: 'A device driver translates OS commands into instructions the hardware understands.' },
      { id: 'q3', prompt: 'An interface with windows, icons, menus and a pointer is a:', options: ['CLI', 'GUI', 'BIOS', 'LAN'], answer: 1, explain: 'A graphical user interface uses windows, icons, menus and a pointer.' },
      { id: 'q4', prompt: 'Which type of OS is needed where a response must be immediate, such as aircraft controls?', options: ['Single-user', 'Batch', 'Real-time', 'Multi-user'], answer: 2, explain: 'Real-time operating systems respond to input within a guaranteed time.' },
      { id: 'q5', prompt: 'Giving RAM to running programs is part of:', options: ['File management', 'Memory management', 'Device management', 'Security'], answer: 1, explain: 'Memory management allocates and frees RAM for processes.' },
    ],
  },
  '1.7': {
    notes: `**Setting up safely**

- Switch off and unplug before connecting or opening equipment.
- Keep food and drinks away from computers.
- Use a **UPS** (uninterruptible power supply) to keep power during blackouts and a surge protector against power spikes.
- Arrange cables neatly, keep vents clear, and sit with a straight back and the screen at eye level.

**Booting** is starting the computer. A **cold boot** starts it from off; a **warm boot** restarts a computer that is already on. During booting the computer runs the **POST** (power-on self-test) to check its hardware, then loads the operating system.

**Installing software:** first check the **system requirements** (OS, processor, RAM, storage), then run the installer and follow its steps.`,
    questions: [
      { id: 'q1', prompt: 'Which device keeps a computer running for a while during a blackout?', options: ['Surge protector', 'UPS', 'Router', 'Modem'], answer: 1, explain: 'A UPS has a battery that powers the computer long enough to save work and shut down.' },
      { id: 'q2', prompt: 'POST is carried out during:', options: ['Printing', 'Booting', 'Shutting down', 'Installing a game'], answer: 1, explain: 'The power-on self-test checks the hardware at start-up.' },
      { id: 'q3', prompt: 'Restarting a computer that is already on is called a:', options: ['Cold boot', 'Warm boot', 'Hard reset', 'Format'], answer: 1, explain: 'A warm boot restarts without switching the power off.' },
      { id: 'q4', prompt: 'Why should learners not eat or drink in the computer lab?', options: ['It slows the internet', 'Spills and crumbs can damage equipment', 'It changes the screen colour', 'It deletes files'], answer: 1, explain: 'Liquids and crumbs can short-circuit or jam keyboards and other parts.' },
      { id: 'q5', prompt: 'Before installing new software you should first check the:', options: ['System requirements', 'Printer colour', 'Mouse speed', 'Wallpaper'], answer: 0, explain: 'The computer must meet the minimum OS, processor, RAM and storage requirements.' },
    ],
  },
  '2.1': {
    notes: `**Data communication** is moving data between devices. Its **elements**: sender, receiver, message, transmission medium and **protocol** (the agreed rules for communication).

**Modes of transmission**

| Mode | Direction | Example |
| --- | --- | --- |
| Simplex | One way only | Radio and TV broadcast |
| Half-duplex | Both ways, one at a time | Walkie-talkie |
| Full-duplex | Both ways at the same time | Phone call |

**Serial** transmission sends bits one after another on a single line; **parallel** sends several bits at once on several lines. **Bandwidth** is how much data a channel carries per second, measured in bits per second (bps).`,
    questions: [
      { id: 'q1', prompt: 'A walkie-talkie uses which mode of transmission?', options: ['Simplex', 'Half-duplex', 'Full-duplex', 'Parallel'], answer: 1, explain: 'Both users can talk, but only one at a time.' },
      { id: 'q2', prompt: 'Television broadcasting is an example of:', options: ['Simplex', 'Half-duplex', 'Full-duplex', 'Mesh'], answer: 0, explain: 'The signal only travels from the station to viewers.' },
      { id: 'q3', prompt: 'The agreed rules that govern data communication are called:', options: ['Bandwidth', 'Protocol', 'Medium', 'Topology'], answer: 1, explain: 'A protocol sets the rules both sides follow, such as TCP/IP.' },
      { id: 'q4', prompt: 'Bandwidth is measured in:', options: ['Bits per second', 'Hertz per byte', 'Pixels', 'Metres'], answer: 0, explain: 'Bandwidth is the data rate of a channel, in bits per second (bps, Mbps, Gbps).' },
      { id: 'q5', prompt: 'Sending bits one after another on a single line is:', options: ['Parallel transmission', 'Serial transmission', 'Full-duplex', 'Broadcasting'], answer: 1, explain: 'Serial transmission uses one line and sends bits in sequence.' },
    ],
  },
  '2.2': {
    notes: `**Wired (guided) media**

- **Twisted pair** (UTP and STP): cheap and common in LANs, with **RJ45** connectors
- **Coaxial cable**: a central copper core with shielding, used for cable TV
- **Fibre optic**: sends data as **pulses of light**; very high bandwidth, long distances, and not affected by electromagnetic interference

**Wireless (unguided) media**

- **Radio waves**: Wi-Fi and Bluetooth
- **Microwaves**: need a clear **line of sight** between towers or dishes
- **Infrared**: very short range, line of sight, such as TV remotes
- **Satellite**: covers huge areas, with some delay`,
    questions: [
      { id: 'q1', prompt: 'Which medium carries data as pulses of light?', options: ['Coaxial cable', 'Twisted pair', 'Fibre optic', 'Microwave'], answer: 2, explain: 'Fibre-optic cable carries light through glass or plastic fibres.' },
      { id: 'q2', prompt: 'UTP cables in a school LAN use which connector?', options: ['RJ11', 'RJ45', 'HDMI', 'BNC'], answer: 1, explain: 'Ethernet twisted-pair cables use RJ45 connectors.' },
      { id: 'q3', prompt: 'Which wireless medium needs towers to be in line of sight of each other?', options: ['Microwave', 'Bluetooth', 'Coaxial', 'Twisted pair'], answer: 0, explain: 'Terrestrial microwave links need a clear straight path between dishes.' },
      { id: 'q4', prompt: 'Which medium is not affected by electromagnetic interference?', options: ['UTP', 'Coaxial', 'Fibre optic', 'Radio'], answer: 2, explain: 'Light in a fibre is not disturbed by electrical noise.' },
      { id: 'q5', prompt: 'A TV remote control uses:', options: ['Infrared', 'Satellite', 'Fibre optic', 'Microwave'], answer: 0, explain: 'Remotes send short-range infrared signals.' },
    ],
  },
  '2.3': {
    notes: `**Network devices**

- **NIC** (network interface card): connects a device to a network; each has a unique MAC address
- **Hub**: sends incoming data to every connected device
- **Switch**: sends data only to the device it is meant for, using MAC addresses
- **Router**: connects different networks, such as a school LAN to the internet, and directs packets using IP addresses
- **Modem**: converts digital signals to analog and back (modulation and demodulation)
- **Access point**: lets wireless devices join a wired network
- **Repeater**: regenerates weak signals so they travel further

**Types of network** by size: PAN (personal), LAN (a room, building or school), MAN (a town) and WAN (countries; the internet is the largest WAN).`,
    questions: [
      { id: 'q1', prompt: 'Which device connects the school LAN to the internet and directs packets by IP address?', options: ['Hub', 'Router', 'Repeater', 'NIC'], answer: 1, explain: 'Routers join networks and choose paths using IP addresses.' },
      { id: 'q2', prompt: 'Which device sends data only to the device it is meant for?', options: ['Hub', 'Switch', 'Repeater', 'Modem'], answer: 1, explain: 'A switch learns MAC addresses and forwards frames only to the right port.' },
      { id: 'q3', prompt: 'Which device regenerates weak signals?', options: ['Repeater', 'Router', 'Modem', 'Printer'], answer: 0, explain: 'A repeater boosts and regenerates signals to extend a network.' },
      { id: 'q4', prompt: 'Every computer needs which part to connect to a network?', options: ['Sound card', 'NIC', 'Webcam', 'Optical drive'], answer: 1, explain: 'A network interface card (wired or wireless) connects a device to the network.' },
      { id: 'q5', prompt: 'A network that covers one school compound is a:', options: ['PAN', 'LAN', 'MAN', 'WAN'], answer: 1, explain: 'A local area network covers a small area such as a building or compound.' },
    ],
  },
  '2.4': {
    notes: `A **topology** is how devices in a network are arranged and connected.

| Topology | How it works | Strength | Weakness |
| --- | --- | --- | --- |
| Bus | All devices on one backbone cable with **terminators** at each end | Cheap, little cable | A break in the backbone stops the network |
| Star | Each device connects to a central switch or hub | Easy to add devices; one faulty cable affects one device | If the central device fails, the network stops |
| Ring | Each device links to two neighbours; data passes round, often using a **token** | Orderly, no collisions | One break can stop the ring |
| Mesh | Devices connect to many others | Very fault tolerant | Needs a lot of cable; expensive |

A **tree** or **hybrid** topology combines these, such as several stars joined by a backbone.`,
    questions: [
      { id: 'q1', prompt: 'In which topology does every device connect to a central switch?', options: ['Bus', 'Star', 'Ring', 'Mesh'], answer: 1, explain: 'A star topology has a central switch or hub.' },
      { id: 'q2', prompt: 'Which topology needs terminators at both ends of the backbone?', options: ['Bus', 'Star', 'Ring', 'Tree'], answer: 0, explain: 'Terminators stop signals bouncing back along the bus.' },
      { id: 'q3', prompt: 'Which topology is the most fault tolerant but needs the most cable?', options: ['Bus', 'Star', 'Ring', 'Mesh'], answer: 3, explain: 'In a mesh there are many paths, so one broken link rarely stops communication.' },
      { id: 'q4', prompt: 'Token passing is used in which topology?', options: ['Ring', 'Bus', 'Star', 'Mesh'], answer: 0, explain: 'In a token ring, a device may send only when it holds the token.' },
      { id: 'q5', prompt: 'What is the main weakness of a star topology?', options: ['It uses no cable', 'If the central device fails, the whole network stops', 'Devices cannot be added', 'It needs terminators'], answer: 1, explain: 'The central switch is a single point of failure.' },
    ],
  },
}
