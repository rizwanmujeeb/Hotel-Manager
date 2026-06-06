import React, { useState, useEffect, useRef } from 'react';
import {
  StyleSheet,
  Text,
  View,
  ScrollView,
  TextInput,
  TouchableOpacity,
  Switch,
  Modal,
  SafeAreaView,
  StatusBar,
  Alert,
  Dimensions,
  Platform,
  useWindowDimensions
} from 'react-native';
import { Ionicons, MaterialCommunityIcons, FontAwesome, FontAwesome5 } from '@expo/vector-icons';
import * as FileSystem from 'expo-file-system';
import * as Sharing from 'expo-sharing';
import * as Print from 'expo-print';
import { Asset } from 'expo-asset';

const API_URL = Platform.select({
    android: 'http://10.0.2.2:3010/api',
    ios: 'http://localhost:3010/api',
    default: 'http://localhost:3010/api'
  });

  // --- CONSTANTS & MOCK DATA (LOCALIZED IN INDIAN RUPEES ₹) ---

  const ROOMS = [{
    number: '101',
    floor: '1st Floor',
    type: 'Standard King',
    price: 1800
  }, {
    number: '102',
    floor: '1st Floor',
    type: 'Standard King',
    price: 1800
  }, {
    number: '103',
    floor: '1st Floor',
    type: 'Standard King',
    price: 1800
  }, {
    number: '104',
    floor: '1st Floor',
    type: 'Standard King',
    price: 1800
  }, {
    number: '105',
    floor: '1st Floor',
    type: 'Standard King',
    price: 1800
  }, {
    number: '201',
    floor: '2nd Floor',
    type: 'Deluxe Queen',
    price: 2800
  }, {
    number: '202',
    floor: '2nd Floor',
    type: 'Deluxe Queen',
    price: 2800
  }, {
    number: '203',
    floor: '2nd Floor',
    type: 'Deluxe Queen',
    price: 2800
  }, {
    number: '204',
    floor: '2nd Floor',
    type: 'Deluxe Queen',
    price: 2800
  }, {
    number: '205',
    floor: '2nd Floor',
    type: 'Deluxe Queen',
    price: 2800
  }, {
    number: '301',
    floor: '3rd Floor',
    type: 'Executive Suite',
    price: 5000
  }, {
    number: '302',
    floor: '3rd Floor',
    type: 'Executive Suite',
    price: 5000
  }, {
    number: '303',
    floor: '3rd Floor',
    type: 'Executive Suite',
    price: 5000
  }, {
    number: '401',
    floor: '4th Floor',
    type: 'Presidential Suite',
    price: 9500
  }, {
    number: '402',
    floor: '4th Floor',
    type: 'Presidential Suite',
    price: 9500
  }];
  const BOOKING_MODES = ['Direct Walk-In', 'OTA - Booking.com', 'OTA - Expedia', 'OTA - Airbnb', 'Direct Website', 'Phone Reservation', 'Corporate Booking'];
  const ROOM_TYPES = ['Standard King', 'Deluxe Queen', 'Executive Suite', 'Presidential Suite'];
  const OFFLINE_FALLBACK_BOOKINGS = [{
    id: 'b1',
    guestName: 'John Doe',
    numGuests: 2,
    primaryMobile: '(555) 019-2834',
    secondaryMobile: '(555) 019-2835',
    roomNumber: '101',
    isPartialDay: false,
    startDate: '2026-05-10',
    endDate: '2026-05-14',
    bookingMode: 'OTA - Booking.com',
    roomType: 'Standard King',
    checkInTime: '14:00',
    checkOutTime: '11:00',
    comments: 'Requesting room close to elevator. Needs late checkout if possible.',
    amountPaid: 7200,
    checkInLogged: 'May 10, 2026 14:15'
  }, {
    id: 'b2',
    guestName: 'Sarah Jenkins',
    numGuests: 1,
    primaryMobile: '(555) 014-4921',
    secondaryMobile: '',
    roomNumber: '203',
    isPartialDay: false,
    startDate: '2026-05-08',
    endDate: '2026-05-12',
    bookingMode: 'Direct Walk-In',
    roomType: 'Deluxe Queen',
    checkInTime: '15:30',
    checkOutTime: '11:00',
    comments: 'Guest requested extra feather pillows.',
    amountPaid: 11200,
    checkInLogged: 'May 08, 2026 15:30'
  }, {
    id: 'b3',
    guestName: 'Michael Chang',
    numGuests: 3,
    primaryMobile: '(555) 017-7100',
    secondaryMobile: '(555) 017-7101',
    roomNumber: '302',
    isPartialDay: true,
    partialDate: '2026-05-11',
    startTime: '09:00',
    endTime: '17:00',
    bookingMode: 'Corporate Booking',
    roomType: 'Executive Suite',
    checkInTime: '09:00',
    checkOutTime: '17:00',
    comments: 'Day-use for business conference preparation.',
    amountPaid: 2500,
    checkInLogged: 'May 11, 2026 09:05'
  }];

  // --- HELPER UTILITIES ---

  const getTodayString = () => {
    const date = new Date();
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  };
  const getFutureDateString = daysAhead => {
    const date = new Date();
    date.setDate(date.getDate() + daysAhead);
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  };
  const formatDateHuman = dateStr => {
    if (!dateStr) return '';
    const parts = dateStr.split('-');
    if (parts.length !== 3) return dateStr;
    const year = parts[0];
    const monthIdx = parseInt(parts[1], 10) - 1;
    const day = parseInt(parts[2], 10);
    const months = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
    return `${months[monthIdx]} ${day}, ${year}`;
  };
  const formatDateShort = dateStr => {
    if (!dateStr) return '';
    const parts = dateStr.split('-');
    if (parts.length !== 3) return dateStr;
    const year = parts[0].slice(2);
    const monthIdx = parseInt(parts[1], 10) - 1;
    const day = parts[2];
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    return `${day} ${months[monthIdx]} '${year}`;
  };
  const formatPhoneNumber = text => {
    const cleaned = text.replace(/\D/g, '');
    if (cleaned.length === 0) return '';
    if (cleaned.length <= 3) return `(${cleaned}`;
    if (cleaned.length <= 6) return `(${cleaned.slice(0, 3)}) ${cleaned.slice(3)}`;
    return `(${cleaned.slice(0, 3)}) ${cleaned.slice(3, 6)}-${cleaned.slice(6, 10)}`;
  };
  const formatTimeInput = text => {
    const cleaned = text.replace(/\D/g, '');
    if (cleaned.length === 0) return '';
    if (cleaned.length <= 2) {
      const hrs = parseInt(cleaned, 10);
      if (hrs > 23) return '23';
      return cleaned;
    }
    const hrs = cleaned.slice(0, 2);
    let mins = cleaned.slice(2, 4);
    const minsVal = parseInt(mins, 10);
    if (minsVal > 59) mins = '59';
    return `${hrs}:${mins}`;
  };

  // Check if a room is occupied on overlapping dates/times
  const isRoomOccupiedOnDates = (roomNumber, isPartial, startDate, endDate, partialDate, startTime, endTime, bookings) => {
    return bookings.some(b => {
      if (b.roomNumber !== roomNumber) return false;
      if (b.isPartialDay) {
        const existingDate = b.partialDate;
        if (isPartial) {
          if (existingDate === partialDate) {
            // Check time overlap: (start1 < end2) && (end1 > start2)
            const pStart = startTime || '00:00';
            const pEnd = endTime || '23:59';
            const bStart = b.startTime;
            const bEnd = b.endTime;
            return pStart < bEnd && pEnd > bStart;
          }
        } else {
          // Proposed is full day stay. Does it overlap with existing partial day date?
          return startDate <= existingDate && existingDate <= endDate;
        }
      } else {
        // Existing is full day stay
        if (isPartial) {
          // Proposed is partial day. Does the existing full stay cover the proposed partial day date?
          return b.startDate <= partialDate && partialDate <= b.endDate;
        } else {
          // Both are full day stays. Do they overlap?
          return startDate <= b.endDate && endDate >= b.startDate;
        }
      }
      return false;
    });
  };
  function App() {
    // --- APPLICATION STATES ---
    const [activeTab, setActiveTab] = useState('dashboard'); // 'dashboard' or 'checkin'
    const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
    const {
      width: windowWidth
    } = (0, useWindowDimensions)();
    const isNarrow = windowWidth < 768;
    const [bookings, setBookings] = useState([]);
    const [userRole, setUserRole] = useState('MANAGER');
    const [isAdminPasswordModalVisible, setIsAdminPasswordModalVisible] = useState(false);
    const [enteredPassword, setEnteredPassword] = useState('');
    const [deleteConfirmConfig, setDeleteConfirmConfig] = useState(null); // { id: string, guestName: string }
    const [reservationAdvance, setReservationAdvance] = useState(0); // Advance paid during booking reservation
    const [checkInFromReservationId, setCheckInFromReservationId] = useState(null); // Track which reservation we're checking in from

    // Handle Role Elevation / De-elevation
    const handleRoleToggle = () => {
      if (userRole === 'ADMIN') {
        if (Platform.OS === 'web') {
          const confirmSwitch = window.confirm("Do you want to switch back to MANAGER role and revoke deletion permissions?");
          if (confirmSwitch) {
            setUserRole('MANAGER');
            alert('Successfully switched back to MANAGER role.');
          }
        } else {
          Alert.alert('Switch User Role', 'Do you want to switch back to MANAGER role and revoke deletion permissions?', [{
            text: 'Cancel',
            style: 'cancel'
          }, {
            text: 'Yes, Switch',
            onPress: () => {
              setUserRole('MANAGER');
              Alert.alert('Role Changed', 'Successfully switched back to MANAGER role.');
            }
          }]);
        }
      } else {
        setIsAdminPasswordModalVisible(true);
      }
    };
    const [dashboardFilterDate, setDashboardFilterDate] = useState(getTodayString());

    // Database health connectivity status state
    const [dbStatus, setDbStatus] = useState('connecting'); // 'connecting', 'online', 'offline'

    // --- FORM STATES ---
    const [guestName, setGuestName] = useState('');
    const [numGuests, setNumGuests] = useState(1);
    const [primaryMobile, setPrimaryMobile] = useState('');
    const [secondaryMobile, setSecondaryMobile] = useState('');

    // Picklist items states
    const [bookingModes, setBookingModes] = useState(BOOKING_MODES);
    const [bookingMode, setBookingMode] = useState('Direct Walk-In');

    // Dynamic datasets fetched from SQL Server Room_master and ROOMS tables
    const [roomTypesList, setRoomTypesList] = useState([{
      id: 3,
      name: 'Single',
      basePrice: 1200
    }, {
      id: 1,
      name: 'Deluxe',
      basePrice: 2500
    }, {
      id: 2,
      name: 'Premium',
      basePrice: 3000
    }, {
      id: 5,
      name: 'Dormitory',
      basePrice: 500
    }]);
    const [roomsDatabase, setRoomsDatabase] = useState([{
      id: 1,
      roomTypeId: 3,
      roomNo: '106',
      roomName: 'SINGLE AC ROOM'
    }, {
      id: 2,
      roomTypeId: 3,
      roomNo: '111',
      roomName: 'SINGLE AC ROOM'
    }, {
      id: 3,
      roomTypeId: 3,
      roomNo: '202',
      roomName: 'SINGLE ROOM'
    }, {
      id: 4,
      roomTypeId: 3,
      roomNo: '206',
      roomName: 'SINGLE ROOM'
    }]);
    const [roomType, setRoomType] = useState('Deluxe');
    const [selectedRoomTypeId, setSelectedRoomTypeId] = useState(1);
    const [selectedRoomNumber, setSelectedRoomNumber] = useState('');
    const [selectedRoomName, setSelectedRoomName] = useState('');
    const [isPartialDay, setIsPartialDay] = useState(false);
    const [startDate, setStartDate] = useState(getTodayString());
    const [endDate, setEndDate] = useState(getFutureDateString(1));
    const [partialDate, setPartialDate] = useState(getTodayString());

    // Check-In and Check-Out times state
    const [checkInTime, setCheckInTime] = useState('14:00');
    const [checkOutTime, setCheckOutTime] = useState('11:00');

    // Comments box state
    const [comments, setComments] = useState('');

    // Manual Price entry state (defaults to empty as requested)
    const [amountPaid, setAmountPaid] = useState('');

    // --- BOOKINGS TAB SPECIFIC STATES ---
    const [advanceStatus, setAdvanceStatus] = useState('NOT GIVEN'); // 'GIVEN' or 'NOT GIVEN'
    const [accountsList, setAccountsList] = useState(['Anu', 'BOOKING', 'Mujeeb', 'Other']);
    const [paymentTo, setPaymentTo] = useState('Anu');

    // --- EXPENSES SECTION STATES ---
    const [expenses, setExpenses] = useState([]);
    const [expenseAccounts, setExpenseAccounts] = useState(['General Expense', 'Salary', 'Rent', 'Electricity', 'Maintenance']);
    const [selectedExpenseName, setSelectedExpenseName] = useState('');
    const [selectedExpenseDate, setSelectedExpenseDate] = useState(getTodayString());
    const [expenseAmount, setExpenseAmount] = useState('');

    // --- CALENDAR MODAL STATES ---
    const [calendarTarget, setCalendarTarget] = useState(null); // 'startDate', 'endDate', 'partialDate', 'dashboard'
    const [calendarMonth, setCalendarMonth] = useState(new Date());

    // --- GENERIC PICKLIST MODAL STATE ---
    const [picklistConfig, setPicklistConfig] = useState(null); // { title: string, options: [], current: string, onSelect: fn }

    // --- ASYNC DATABASE SYNCHRONIZER HOOK ---
    const syncWithDatabase = async () => {
      try {
        console.log(`Connecting to backend database service at ${API_URL}...`);
        const response = await fetch(`${API_URL}/bookings`, {
          headers: {
            'Cache-Control': 'no-cache'
          }
        });
        if (!response.ok) throw new Error('Unhealthy API response');
        const liveData = await response.json();
        setBookings(liveData);

        // Load Dynamic Booking Modes from Agent_Master SQL database table
        try {
          const modesRes = await fetch(`${API_URL}/booking-modes`);
          if (modesRes.ok) {
            const liveModes = await modesRes.json();
            if (Array.isArray(liveModes) && liveModes.length > 0) {
              setBookingModes(liveModes);
            }
          }
        } catch (err) {
          console.warn('Failed to load dynamic booking modes from SQL Server Agent_Master table:', err.message);
        }

        // Load Dynamic Room Types from Room_master
        try {
          const roomTypesRes = await fetch(`${API_URL}/room-types`);
          if (roomTypesRes.ok) {
            const liveRoomTypes = await roomTypesRes.json();
            if (Array.isArray(liveRoomTypes) && liveRoomTypes.length > 0) {
              setRoomTypesList(liveRoomTypes);
            }
          }
        } catch (err) {
          console.warn('Failed to load dynamic room types from Room_master table:', err.message);
        }

        // Load Dynamic Rooms List from ROOMS
        try {
          const roomsRes = await fetch(`${API_URL}/rooms-list`);
          if (roomsRes.ok) {
            const liveRooms = await roomsRes.json();
            if (Array.isArray(liveRooms) && liveRooms.length > 0) {
              setRoomsDatabase(liveRooms);
            }
          }
        } catch (err) {
          console.warn('Failed to load dynamic rooms list from ROOMS table:', err.message);
        }

        // Load Dynamic Accounts from ACCOUNTS where ACC_CLASS = 1
        try {
          const accountsRes = await fetch(`${API_URL}/accounts`);
          if (accountsRes.ok) {
            const liveAccounts = await accountsRes.json();
            if (Array.isArray(liveAccounts) && liveAccounts.length > 0) {
              setAccountsList(liveAccounts);
              // Default to the first account if current is not in the list
              if (!liveAccounts.includes(paymentTo)) {
                setPaymentTo(liveAccounts[0]);
              }
            }
          }
        } catch (err) {
          console.warn('Failed to load accounts list from ACCOUNTS table:', err.message);
        }

        // Load Dynamic Expense Accounts from ACCOUNTS where ACC_CLASS = 4
        try {
          const expAccountsRes = await fetch(`${API_URL}/expense-accounts`);
          if (expAccountsRes.ok) {
            const liveExpAccounts = await expAccountsRes.json();
            if (Array.isArray(liveExpAccounts) && liveExpAccounts.length > 0) {
              setExpenseAccounts(liveExpAccounts);
            }
          }
        } catch (err) {
          console.warn('Failed to load expense accounts list from ACCOUNTS table:', err.message);
        }

        // Load recorded expenses list
        try {
          const expensesRes = await fetch(`${API_URL}/expenses`);
          if (expensesRes.ok) {
            const liveExpenses = await expensesRes.json();
            if (Array.isArray(liveExpenses)) {
              setExpenses(liveExpenses);
            }
          }
        } catch (err) {
          console.warn('Failed to load recorded expenses list:', err.message);
        }
        setDbStatus('online');
        console.log('Database synchronization complete. Live datasets loaded.');
      } catch (error) {
        console.warn('Backend database server unreachable. Activating safe local cache.');
        console.warn(error.message);

        // Fallback: Use mock data inside client state if db is blank/offline
        if (bookings.length === 0) {
          setBookings(OFFLINE_FALLBACK_BOOKINGS);
        }
        setDbStatus('offline');
      }
    };
    useEffect(() => {
      syncWithDatabase();

      // Poll the DB status every 15 seconds to ensure seamless offline/online switches
      const interval = setInterval(syncWithDatabase, 15000);
      return () => clearInterval(interval);
    }, []);

    // Reset selected room if dates or times change to avoid checking in to newly-occupied room
    useEffect(() => {
      setSelectedRoomNumber('');
      setSelectedRoomName('');
    }, [isPartialDay, startDate, endDate, partialDate, checkInTime, checkOutTime, selectedRoomTypeId]);

    // Adjust times defaults based on stay mode
    useEffect(() => {
      if (isPartialDay) {
        setCheckInTime('09:00');
        setCheckOutTime('17:00');
      } else {
        setCheckInTime('14:00');
        setCheckOutTime('11:00');
      }
    }, [isPartialDay]);

    // Filter rooms based on active selectedRoomTypeId
    const getRoomsFilteredByType = () => {
      return roomsDatabase.filter(r => r.roomTypeId === selectedRoomTypeId);
    };

    // Helper to compute standard price reference for the selected room stay duration
    const getStandardPriceReference = () => {
      const activeType = roomTypesList.find(t => t.id === selectedRoomTypeId);
      const basePrice = activeType?.basePrice || 2500; // default/fallback base price

      if (isPartialDay) {
        return Math.round(basePrice * 0.5); // 50% for partial
      } else {
        try {
          const start = new Date(startDate);
          const end = new Date(endDate);
          const diffTime = Math.abs(end - start);
          const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
          const nights = diffDays > 0 ? diffDays : 1;
          return basePrice * nights;
        } catch (e) {
          return basePrice;
        }
      }
    };

    // --- ACTIONS ---

    const handleCheckInSubmit = async (isFutureBooking = false) => {
      // Validations
      if (!guestName.trim()) {
        Alert.alert('Missing Field', 'Please enter the main guest name.');
        return;
      }
      if (!primaryMobile.trim() || primaryMobile.length < 14 && Platform.OS !== 'web') {
        // Relax mobile validation slightly for easier testing on web if needed
        if (!primaryMobile.trim()) {
          Alert.alert('Invalid Field', 'Please enter a valid primary mobile number.');
          return;
        }
      }
      if (!isFutureBooking && !selectedRoomNumber) {
        Alert.alert('Missing Field', 'Please select a room number from the list.');
        return;
      }
      if (!isPartialDay) {
        if (startDate > endDate) {
          Alert.alert('Invalid Dates', 'Check-Out Date must be on or after Check-In Date.');
          return;
        }
      } else {
        if (!checkInTime || !checkOutTime) {
          Alert.alert('Missing Fields', 'Please enter check-in and check-out times for partial stay.');
          return;
        }
        if (checkInTime >= checkOutTime) {
          Alert.alert('Invalid Times', 'Check-Out Time must be after Check-In Time.');
          return;
        }
      }
      if (!amountPaid || parseFloat(amountPaid) < 0) {
        Alert.alert('Missing Field', 'Please enter the collected payment amount manually.');
        return;
      }

      // Capture booking timestamp
      const now = new Date();
      const formattedCheckInLogged = `${now.toLocaleDateString('en-US', {
        month: 'short',
        day: '2-digit',
        year: 'numeric'
      })} ${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
      const newBooking = {
        id: 'b_' + Math.random().toString(36).substr(2, 9),
        guestName: guestName.trim(),
        numGuests: parseInt(numGuests, 10),
        primaryMobile,
        secondaryMobile: secondaryMobile.trim() || '',
        roomNumber: isFutureBooking ? 'TBD' : selectedRoomNumber,
        isPartialDay,
        startDate: isPartialDay ? '' : startDate,
        endDate: isPartialDay ? '' : endDate,
        partialDate: isPartialDay ? partialDate : '',
        startTime: isPartialDay ? checkInTime : '',
        endTime: isPartialDay ? checkOutTime : '',
        checkInTime,
        checkOutTime,
        bookingMode,
        roomType,
        comments: comments.trim(),
        amountPaid: parseFloat(amountPaid || '0'),
        checkInLogged: formattedCheckInLogged,
        paymentTo: advanceStatus === 'GIVEN' ? paymentTo : ''
      };

      // Attempt backend database storage sync first
      try {
        setDbStatus('connecting');
        const response = await fetch(`${API_URL}/bookings`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify(newBooking)
        });
        if (!response.ok) {
          throw new Error('API server declined the booking payload');
        }
        console.log('Successfully saved check-in inside remote MySQL!');
        // Re-fetch database registry to keep layouts perfectly aligned
        await syncWithDatabase();
        if (Platform.OS === 'web') {
          const choice = window.confirm(`Checked-in Successfully\r\n\r\nGuest ${guestName.trim()} has been registered in Room ${selectedRoomNumber}!\r\n\r\nClick "OK" to Go to Dashboard, or "Cancel" to Check-in Another.`);
          if (choice) {
            setActiveTab('dashboard');
            if (isPartialDay) {
              setDashboardFilterDate(partialDate);
            } else {
              setDashboardFilterDate(startDate);
            }
          } else {
            resetForm();
          }
        } else {
          Alert.alert('Checked-in Successfully', `Guest ${guestName.trim()} has been registered in Room ${selectedRoomNumber}!`, [{
            text: 'Go to Dashboard',
            onPress: () => {
              setActiveTab('dashboard');
              if (isPartialDay) {
                setDashboardFilterDate(partialDate);
              } else {
                setDashboardFilterDate(startDate);
              }
            }
          }, {
            text: 'Check-in Another',
            onPress: () => resetForm()
          }]);
        }
      } catch (dbError) {
        console.warn('MS SQL storage unavailable. Saving booking inside offline container state...', dbError.message);

        // Fallback: save locally
        setBookings([newBooking, ...bookings]);
        setDbStatus('offline');
        if (Platform.OS === 'web') {
          const choice = window.confirm(`Checked-in Successfully\r\n\r\nGuest ${guestName.trim()} checked in (offline backup cache).\r\n\r\nClick "OK" to Go to Dashboard, or "Cancel" to remain here.`);
          if (choice) {
            setActiveTab('dashboard');
            if (isPartialDay) {
              setDashboardFilterDate(partialDate);
            } else {
              setDashboardFilterDate(startDate);
            }
          } else {
            resetForm();
          }
        } else {
          Alert.alert('Checked-in Successfully', `Guest ${guestName.trim()} checked in (offline backup cache).`, [{
            text: 'Go to Dashboard',
            onPress: () => {
              setActiveTab('dashboard');
              if (isPartialDay) {
                setDashboardFilterDate(partialDate);
              } else {
                setDashboardFilterDate(startDate);
              }
            }
          }, {
            text: 'Okay',
            onPress: () => resetForm()
          }]);
        }
      }
    };
    const executeBookingDeletionApi = async id => {
      console.log('CRITICAL: executeBookingDeletionApi triggered for ID:', id);
      try {
        console.log(`Sending DELETE fetch request to: ${API_URL}/bookings/${id}`);
        const response = await fetch(`${API_URL}/bookings/${id}`, {
          method: 'DELETE'
        });
        console.log('DELETE fetch response status:', response.status);
        if (response.ok) {
          console.log(`Booking ${id} deleted securely from MS SQL.`);
          await syncWithDatabase();
          if (Platform.OS === 'web') {
            alert('Check-In record deleted securely from server database.');
          } else {
            Alert.alert('Deleted', 'Check-In record deleted securely from server database.');
          }
        } else {
          const errorText = await response.text();
          console.error('DELETE request rejected by server:', errorText);
          throw new Error('API server rejected DELETE request');
        }
      } catch (err) {
        console.warn('MS SQL deletion unavailable. Deleting from local memory.', err.message);
        setBookings(bookings.filter(b => b.id !== id));
        if (Platform.OS === 'web') {
          alert('Record removed from local application memory.');
        } else {
          Alert.alert('Deleted Locally', 'Record removed from local application memory.');
        }
      }
    };
    const handleBookingDelete = (id, guestName) => {
      console.log('CRITICAL: Delete button pressed for guest:', guestName, 'ID:', id);
      setDeleteConfirmConfig({
        id,
        guestName
      });
    };
    const resetForm = () => {
      setGuestName('');
      setNumGuests(1);
      setPrimaryMobile('');
      setSecondaryMobile('');
      setBookingMode(bookingModes[0] || 'Direct Walk-In');
      setRoomType(roomTypesList[0]?.name || 'Deluxe');
      setSelectedRoomTypeId(roomTypesList[0]?.id || 1);
      setSelectedRoomNumber('');
      setSelectedRoomName('');
      setIsPartialDay(false);
      setStartDate(getTodayString());
      setEndDate(getFutureDateString(1));
      setPartialDate(getTodayString());
      setCheckInTime('14:00');
      setCheckOutTime('11:00');
      setComments('');
      setAmountPaid('');
      setAdvanceStatus('NOT GIVEN');
      setPaymentTo(accountsList[0] || 'Anu');
      setReservationAdvance(0);
      setCheckInFromReservationId(null);
    };

    // Handle checking in a guest from an upcoming reservation
    const handleReservationCheckIn = (booking) => {
      // Populate all form fields from the booking data
      setGuestName(booking.guestName || '');
      setNumGuests(booking.numGuests || 1);
      setPrimaryMobile(booking.primaryMobile || '');
      setSecondaryMobile(booking.secondaryMobile || '');
      setBookingMode(booking.bookingMode || bookingModes[0] || 'Direct Walk-In');
      setIsPartialDay(!!booking.isPartialDay);
      setComments(booking.comments || '');

      // Set dates and times from booking
      if (booking.isPartialDay) {
        setPartialDate(booking.partialDate || getTodayString());
        setCheckInTime(booking.checkInTime || '09:00');
        setCheckOutTime(booking.checkOutTime || '17:00');
      } else {
        setStartDate(booking.startDate || getTodayString());
        setEndDate(booking.endDate || getFutureDateString(1));
        setCheckInTime(booking.checkInTime || '14:00');
        setCheckOutTime(booking.checkOutTime || '11:00');
      }

      // Set room type from booking
      if (booking.roomType) {
        setRoomType(booking.roomType);
        const matchedType = roomTypesList.find(t => t.name === booking.roomType);
        if (matchedType) {
          setSelectedRoomTypeId(matchedType.id);
        }
      }

      // Room is not assigned yet (TBD), so leave room selection empty
      setSelectedRoomNumber('');
      setSelectedRoomName('');

      // Track the advance amount paid during reservation
      const advanceAmount = booking.amountPaid || 0;
      setReservationAdvance(advanceAmount);
      setCheckInFromReservationId(booking.id);

      // Clear the amount paid field so the user can enter the new collected amount
      setAmountPaid('');

      // Switch to the check-in tab
      setActiveTab('checkin');
    };

    // Check which bookings are active on the filtered dashboard date
    const getFilteredBookings = () => {
      const filter = dashboardFilterDate;
      return bookings.filter(b => {
        if (b.isPartialDay) {
          return b.partialDate === filter;
        } else {
          return b.startDate <= filter && filter <= b.endDate;
        }
      });
    };
    const filteredBookings = getFilteredBookings();

    // Future Bookings (TBD Room Number)
    const futureBookings = bookings.filter(b => b.roomNumber === 'TBD').sort((a, b) => {
      const dateA = a.isPartialDay ? a.partialDate : a.startDate;
      const dateB = b.isPartialDay ? b.partialDate : b.startDate;
      return dateA.localeCompare(dateB);
    });

    // Excel (CSV) Download Report Functionality
    const downloadReport = async () => {
      if (filteredBookings.length === 0) {
        if (Platform.OS === 'web') {
          alert('There are no active bookings to download on this date.');
        } else {
          Alert.alert('No Data', 'There are no active bookings to download on this date.');
        }
        return;
      }
      try {
        // 1. Compile CSV Content
        let csvContent = "Biriyom'z Residency Hotel Management Report\r\n";
        csvContent += `Report Date,${formatDateHuman(dashboardFilterDate)}\r\n`;
        csvContent += `Exported At,${new Date().toLocaleString()}\r\n\r\n`;

        // Column headers
        csvContent += 'Room,Room Type,Booking Mode,Guest Name,No. of Guests,Primary Mobile,Secondary Mobile,Stay Type,Check-In Date/Time,Check-Out Date/Time,Amount Paid (INR),Comments,Registered At\r\n';
        filteredBookings.forEach(b => {
          const room = b.roomNumber;
          const rType = `"${b.roomType || 'Standard'}"`;
          const bMode = `"${b.bookingMode || 'Direct'}"`;
          const name = `"${b.guestName.replace(/"/g, '""')}"`;
          const numG = b.numGuests;
          const primary = `"${b.primaryMobile}"`;
          const secondary = b.secondaryMobile ? `"${b.secondaryMobile}"` : 'N/A';
          const typeStr = b.isPartialDay ? 'Partial Day' : 'Full Stay';
          const checkInSchedule = b.isPartialDay ? `${b.partialDate} ${b.checkInTime}` : `${b.startDate} ${b.checkInTime}`;
          const checkOutSchedule = b.isPartialDay ? `${b.partialDate} ${b.checkOutTime}` : `${b.endDate} ${b.checkOutTime}`;
          const amount = b.amountPaid;
          const commStr = b.comments ? `"${b.comments.replace(/"/g, '""')}"` : '""';
          const regTime = `"${b.checkInLogged}"`;
          csvContent += `${room},${rType},${bMode},${name},${numG},${primary},${secondary},${typeStr},${checkInSchedule},${checkOutSchedule},${amount},${commStr},${regTime}\r\n`;
        });

        // 2. Platform Specific Save/Download
        if (Platform.OS === 'web') {
          // Prepend UTF-8 BOM so Excel opens the file correctly with international characters
          const blob = new Blob(['\uFEFF' + csvContent], {
            type: 'text/csv;charset=utf-8;'
          });
          const url = URL.createObjectURL(blob);
          const link = document.createElement('a');
          link.setAttribute('href', url);
          link.setAttribute('download', `Biriyomz_Report_${dashboardFilterDate}.csv`);
          link.style.visibility = 'hidden';
          document.body.appendChild(link);
          link.click();
          document.body.removeChild(link);
          URL.revokeObjectURL(url);
        } else {
          // Write CSV String to File for Native Mobile
          const filename = `Biriyomz_Report_${dashboardFilterDate}.csv`;
          const fileUri = `${FileSystem.documentDirectory}${filename}`;
          await FileSystem.writeAsStringAsync(fileUri, csvContent, {
            encoding: FileSystem.EncodingType.UTF8
          });

          // Share File (Triggers native share or app selector)
          if (await Sharing.isAvailableAsync()) {
            await Sharing.shareAsync(fileUri, {
              mimeType: 'text/csv',
              dialogTitle: `Download Occupancy Report - ${dashboardFilterDate}`,
              UTI: 'public.comma-separated-values-text'
            });
          } else {
            Alert.alert('Unsupported', 'File sharing is not available on this mobile device.');
          }
        }
      } catch (error) {
        console.error('Export Error:', error);
        if (Platform.OS === 'web') {
          alert('An error occurred while generating the spreadsheet report.');
        } else {
          Alert.alert('Export Failed', 'An error occurred while generating the spreadsheet report.');
        }
      }
    };

    // Receipt Printing Functionality
    const handlePrintReceipt = async booking => {
      try {
        const activeType = roomTypesList.find(t => t.name === booking.roomType) || roomTypesList[0];
        const basePrice = activeType?.basePrice || 2500;
        let stayDuration = 1;
        if (booking.isPartialDay) {
          stayDuration = 0.5;
        } else {
          try {
            const start = new Date(booking.startDate);
            const end = new Date(booking.endDate);
            const diffTime = Math.abs(end - start);
            const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
            stayDuration = diffDays > 0 ? diffDays : 1;
          } catch (e) {
            stayDuration = 1;
          }
        }
        const totalAmount = Math.round(basePrice * (booking.isPartialDay ? 0.5 : stayDuration));
        const balance = totalAmount - booking.amountPaid;

        // Load Logo Asset
        let logoSource = '';
        try {
          const logoAsset = Asset.fromModule(require("./assets/receipt_logo.png"));
          await logoAsset.downloadAsync();
          logoSource = logoAsset.uri;
          if (Platform.OS !== 'web') {
            const base64 = await FileSystem.readAsStringAsync(logoAsset.localUri || logoAsset.uri, {
              encoding: FileSystem.EncodingType.Base64
            });
            logoSource = `data:image/png;base64,${base64}`;
          }
        } catch (e) {
          console.warn("Logo loading failed:", e);
        }
        const htmlContent = `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <style>
    body { font-family: 'Helvetica', 'Arial', sans-serif; padding: 15px; color: #1e293b; background: #fff; line-height: 1.4; }
    .header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 25px; }
    .brand-section { display: flex; align-items: center; }
    .logo-img { width: 140px; height: auto; border-radius: 4px; }
    .location-text { margin-left: 15px; font-size: 11px; color: #64748b; font-weight: 600; line-height: 1.5; }
    
    .contact-info { text-align: right; font-size: 10px; color: #475569; }
    .qr-placeholder { background: #f1f5f9; width: 50px; height: 50px; margin-bottom: 5px; display: inline-block; border: 1px solid #e2e8f0; border-radius: 4px; }
    
    .bill-title { text-align: center; font-size: 18px; font-weight: 900; color: #0f172a; border-bottom: 3px solid #0f172a; margin: 15px 0; padding-bottom: 5px; text-transform: uppercase; }
    
    .section-header { background: #f8fafc; border: 1.5px solid #e2e8f0; padding: 6px 12px; font-size: 12px; font-weight: 800; text-transform: uppercase; color: #1e293b; margin-top: 15px; }
    
    .info-grid { width: 100%; border-collapse: collapse; table-layout: fixed; }
    .info-grid td { border: 1.5px solid #e2e8f0; padding: 10px; font-size: 12px; vertical-align: top; }
    .label { font-weight: 700; color: #64748b; width: 110px; display: inline-block; }
    .value { font-weight: 800; color: #e11d48; }
    
    .billing-table { width: 100%; border-collapse: collapse; margin-top: 15px; }
    .billing-table th { background: #f8fafc; border: 1.5px solid #e2e8f0; padding: 10px; text-align: left; font-size: 11px; font-weight: 800; text-transform: uppercase; color: #64748b; }
    .billing-table td { border: 1.5px solid #e2e8f0; padding: 10px; font-size: 12px; font-weight: 600; }
    
    .totals-wrapper { display: flex; justify-content: flex-end; margin-top: 20px; }
    .totals-table { width: 280px; border-collapse: collapse; }
    .totals-table td { border: 1.5px solid #e2e8f0; padding: 10px; font-size: 13px; }
    .total-label { font-weight: 800; color: #1e293b; }
    .total-val { text-align: right; font-weight: 900; }
    .balance-val { color: #e11d48; font-size: 15px; }

    .signature-area { display: flex; justify-content: space-between; margin-top: 60px; padding: 0 40px; }
    .sign-box { text-align: center; width: 180px; border-top: 1.5px solid #1e293b; padding-top: 10px; font-size: 12px; font-weight: 700; color: #0f172a; }
    
    .footer-bar { background: #ef4444; color: #fff; padding: 12px 20px; display: flex; justify-content: space-between; font-size: 11px; font-weight: 700; margin-top: 30px; border-radius: 4px; }
  </style>
</head>
<body>
  <div class="header">
    <div class="brand-section">
      ${logoSource ? `<img src="${logoSource}" class="logo-img" />` : `
        <div style="background: #e11d48; padding: 12px; border-radius: 8px; text-align: center; color: #fff; width: 140px;">
          <div style="font-weight: 900; font-size: 14px; letter-spacing: 1px;">BIRIYOM'Z</div>
          <div style="font-size: 10px; font-weight: 500; opacity: 0.9;">RESIDENCY</div>
        </div>
      `}
      <div class="location-text">
        Munderi, Kalpetta<br>Wayanad, Kerala
      </div>
    </div>
    <div class="contact-info">
      <div class="qr-placeholder" style="display: flex; align-items: center; justify-content: center; font-size: 8px; font-weight: bold; color: #cbd5e1;">LOCATION<br>QR</div><br>
      <div style="font-weight: 800; color: #0f172a; font-size: 11px; margin-bottom: 4px;">CONTACT US</div>
      +91 628 268 9603<br>
      +91 964 568 6484
    </div>
  </div>

  <div class="bill-title">Cash Bill</div>

  <div class="section-header">Booking Info</div>
  <table class="info-grid">
    <tr>
      <td><span class="label">Booking Ref#</span> <span class="value">${booking.id.slice(-6).toUpperCase()}</span></td>
      <td><span class="label">Agent Ref#</span> <span class="value">N/A</span></td>
      <td><span class="label">Print Date:</span> <span class="value">${new Date().toLocaleDateString()}</span></td>
    </tr>
    <tr>
      <td><span class="label">Payment Ref#</span> <span class="value">${booking.id.slice(0, 8)}</span></td>
      <td><span class="label">Agent</span> <span class="value">Private</span></td>
      <td><span class="label">Paid Date:</span> <span class="value">${booking.checkInLogged.split(' ')[0]}</span></td>
    </tr>
    <tr>
      <td colspan="2"><span class="label">Name:</span> <span class="value">${booking.guestName}</span></td>
      <td><span class="label">Address:</span> <span class="value">KERALA, INDIA</span></td>
    </tr>
    <tr>
      <td colspan="3"><span class="label">Contact No:</span> <span class="value">${booking.primaryMobile}</span></td>
    </tr>
  </table>

  <div class="section-header">Room Info</div>
  <table class="info-grid">
    <tr>
      <td><span class="label">Room Nos.</span> <span class="value">${booking.roomNumber}</span></td>
      <td><span class="label">Check-IN Date</span> <span class="value" style="color: #ef4444;">${booking.startDate || booking.partialDate}</span></td>
    </tr>
    <tr>
      <td><span class="label">No. of Guest</span> <span class="value">${booking.numGuests}</span></td>
      <td><span class="label">Check-OUT Date</span> <span class="value" style="color: #ef4444;">${booking.endDate || booking.partialDate}</span></td>
    </tr>
    <tr>
      <td><span class="label">No. of Rooms</span> <span class="value">1</span></td>
      <td><span class="label">No. of Days</span> <span class="value">${booking.isPartialDay ? '0.5' : stayDuration}</span></td>
    </tr>
    <tr>
      <td colspan="2"><span class="label">Room Type:</span> <span class="value">${booking.roomType}</span></td>
    </tr>
  </table>

  <table class="billing-table">
    <thead>
      <tr>
        <th>Billing Info</th>
        <th>Days</th>
        <th>Amount Per Day</th>
        <th>Total</th>
      </tr>
    </thead>
    <tbody>
      <tr>
        <td>Room Rent (${booking.roomType})</td>
        <td>${booking.isPartialDay ? '0.5' : stayDuration}</td>
        <td>₹${basePrice.toLocaleString()}</td>
        <td>₹${totalAmount.toLocaleString()}</td>
      </tr>
      <tr>
        <td>Extra Bed / Person</td>
        <td>0</td>
        <td>₹0</td>
        <td>₹0.00</td>
      </tr>
      <tr>
        <td colspan="3" style="text-align: right;">Tax Amount (0%)</td>
        <td>₹0.00</td>
      </tr>
    </tbody>
  </table>

  <div class="totals-wrapper">
    <table class="totals-table">
      <tr>
        <td class="total-label">Total Amount</td>
        <td class="total-val">₹${totalAmount.toLocaleString()}</td>
      </tr>
      <tr>
        <td class="total-label">Total Paid (Advance)</td>
        <td class="total-val" style="color: #10b981;">₹${booking.amountPaid.toLocaleString()}</td>
      </tr>
      <tr style="background: #fff5f5;">
        <td class="total-label">Balance</td>
        <td class="total-val balance-val">₹${balance.toLocaleString()}</td>
      </tr>
    </table>
  </div>

  <div class="signature-area">
    <div class="sign-box">Guest Signature</div>
    <div class="sign-box">Manager Signature</div>
  </div>

  <div class="footer-bar">
    <div>Email: Biriyomz@Gmail.com, Info@Biriyomz.com</div>
    <div>Website: www.Biriyomz.com</div>
  </div>
</body>
</html>
      `;
        if (Platform.OS === 'web') {
          const printWindow = window.open('', '_blank');
          printWindow.document.write(htmlContent);
          printWindow.document.close();
          printWindow.print();
        } else {
          await Print.printAsync({
            html: htmlContent
          });
        }
      } catch (error) {
        console.error('Failed to generate receipt:', error);
        Alert.alert('Error', 'Could not generate the receipt PDF.');
      }
    };

    // --- CALENDAR GRID GENERATION ---
    const handleCalendarSelect = dateStr => {
      if (calendarTarget === 'startDate') {
        setStartDate(dateStr);
        if (dateStr > endDate) {
          // Automatically shift end date to next day
          const parts = dateStr.split('-');
          const nextDate = new Date(parseInt(parts[0], 10), parseInt(parts[1], 10) - 1, parseInt(parts[2], 10) + 1);
          const y = nextDate.getFullYear();
          const m = String(nextDate.getMonth() + 1).padStart(2, '0');
          const d = String(nextDate.getDate()).padStart(2, '0');
          setEndDate(`${y}-${m}-${d}`);
        }
      } else if (calendarTarget === 'endDate') {
        if (dateStr < startDate) {
          Alert.alert('Date Conflict', 'Check-Out Date cannot be before Check-In Date.');
          return;
        }
        setEndDate(dateStr);
      } else if (calendarTarget === 'partialDate') {
        setPartialDate(dateStr);
      } else if (calendarTarget === 'dashboard') {
        setDashboardFilterDate(dateStr);
      } else if (calendarTarget === 'expenseDate') {
        setSelectedExpenseDate(dateStr);
      }
      setCalendarTarget(null);
    };
    const renderCalendarModal = () => {
      if (!calendarTarget) return null;
      const year = calendarMonth.getFullYear();
      const month = calendarMonth.getMonth();
      const monthsName = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
      const prevMonth = () => {
        setCalendarMonth(new Date(year, month - 1, 1));
      };
      const nextMonth = () => {
        setCalendarMonth(new Date(year, month + 1, 1));
      };

      // Calculate days
      const totalDays = new Date(year, month + 1, 0).getDate();
      const firstDayIndex = new Date(year, month, 1).getDay(); // 0 is Sun

      const days = [];
      // Blank days
      for (let i = 0; i < firstDayIndex; i++) {
        days.push({
          id: `blank-${i}`,
          isBlank: true
        });
      }
      // Real days
      const today = new Date();
      const todayStr = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`;
      let activeSelectedValue = '';
      if (calendarTarget === 'startDate') activeSelectedValue = startDate;
      if (calendarTarget === 'endDate') activeSelectedValue = endDate;
      if (calendarTarget === 'partialDate') activeSelectedValue = partialDate;
      if (calendarTarget === 'dashboard') activeSelectedValue = dashboardFilterDate;
      if (calendarTarget === 'expenseDate') activeSelectedValue = selectedExpenseDate;
      for (let d = 1; d <= totalDays; d++) {
        const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
        days.push({
          id: dateStr,
          dayNum: d,
          dateStr,
          isBlank: false,
          isSelected: dateStr === activeSelectedValue,
          isToday: dateStr === todayStr
        });
      }
      return /*#__PURE__*/<Modal visible={true} transparent={true} animationType="fade">{/*#__PURE__*/<View style={styles.modalOverlay}>{/*#__PURE__*/<View style={styles.calendarCard}>{/*#__PURE__*/<View style={styles.calendarHeader}>{/*#__PURE__*/<TouchableOpacity onPress={prevMonth} style={styles.calendarArrowBtn}>{/*#__PURE__*/<Ionicons name="chevron-back" size={24} color="#F8FAFC" />}</TouchableOpacity>}{/*#__PURE__*/<Text style={styles.calendarHeaderTitle}>{monthsName[month]} {year}</Text>}{/*#__PURE__*/<TouchableOpacity onPress={nextMonth} style={styles.calendarArrowBtn}>{/*#__PURE__*/<Ionicons name="chevron-forward" size={24} color="#F8FAFC" />}</TouchableOpacity>}</View>}{/*#__PURE__*/<View style={styles.weekDaysRow}>{['S', 'M', 'T', 'W', 'T', 'F', 'S'].map((wd, i) => /*#__PURE__*/<Text style={styles.weekDayText} key={i}>{wd}</Text>)}</View>}{/*#__PURE__*/<View style={styles.daysGrid}>{days.map(item => {
                if (item.isBlank) {
                  return /*#__PURE__*/<View style={styles.dayGridCellEmpty} key={item.id} />;
                }
                return /*#__PURE__*/<TouchableOpacity onPress={() => handleCalendarSelect(item.dateStr)} style={[styles.dayGridCell, item.isSelected && styles.dayGridCellSelected, item.isToday && !item.isSelected && styles.dayGridCellToday]} key={item.id}>{/*#__PURE__*/<Text style={[styles.dayGridNumber, item.isSelected && styles.dayGridNumberSelected, item.isToday && !item.isSelected && styles.dayGridNumberToday]}>{item.dayNum}</Text>}</TouchableOpacity>;
              })}</View>}{/*#__PURE__*/<TouchableOpacity onPress={() => setCalendarTarget(null)} style={styles.calendarCloseBtn}>{/*#__PURE__*/<Text style={styles.calendarCloseText}>Cancel</Text>}</TouchableOpacity>}</View>}</View>}</Modal>;
    };

    // --- GENERIC PICKLIST MODAL RENDER ---
    const renderPicklistModal = () => {
      if (!picklistConfig) return null;
      return /*#__PURE__*/<Modal visible={true} transparent={true} animationType="slide">{/*#__PURE__*/<View style={styles.modalOverlay}>{/*#__PURE__*/<View style={styles.picklistCard}>{/*#__PURE__*/<View style={styles.picklistModalHeader}>{/*#__PURE__*/<Text style={styles.picklistModalTitle}>{picklistConfig.title}</Text>}{/*#__PURE__*/<TouchableOpacity onPress={() => setPicklistConfig(null)}>{/*#__PURE__*/<Ionicons name="close" size={24} color="#94A3B8" />}</TouchableOpacity>}</View>}{/*#__PURE__*/<ScrollView style={styles.picklistScrollView}>{picklistConfig.options.map((option, idx) => {
                const isSelected = option === picklistConfig.current;
                return /*#__PURE__*/<TouchableOpacity onPress={() => {
                  picklistConfig.onSelect(option);
                  setPicklistConfig(null);
                }} style={[styles.picklistItemRow, isSelected && styles.picklistItemRowSelected]} key={idx}>{/*#__PURE__*/<Text style={[styles.picklistItemText, isSelected && styles.picklistItemTextSelected]}>{option}</Text>}{isSelected && /*#__PURE__*/<Ionicons name="checkmark" size={18} color="#6366F1" />}</TouchableOpacity>;
              })}</ScrollView>}</View>}</View>}</Modal>;
    };

    // --- EXPENSES SUBMIT AND DELETE HANDLERS ---
    const handleExpenseSubmit = async () => {
      if (!selectedExpenseName) {
        if (Platform.OS === 'web') {
          window.alert('Please select an expense category.');
        } else {
          Alert.alert('Missing Selection', 'Please select an expense category.');
        }
        return;
      }

      if (!expenseAmount || parseFloat(expenseAmount) <= 0) {
        if (Platform.OS === 'web') {
          window.alert('Please enter a valid expense amount.');
        } else {
          Alert.alert('Missing Amount', 'Please enter a valid expense amount.');
        }
        return;
      }

      const now = new Date();
      const formattedLogged = `${now.toLocaleDateString('en-US', {
        month: 'short',
        day: '2-digit',
        year: 'numeric'
      })} ${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;

      const newExpense = {
        id: 'exp_' + Math.random().toString(36).substr(2, 9),
        expenseName: selectedExpenseName,
        expenseDate: selectedExpenseDate,
        amount: parseFloat(expenseAmount) || 0,
        createdLogged: formattedLogged
      };

      try {
        setDbStatus('connecting');
        const response = await fetch(`${API_URL}/expenses`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify(newExpense)
        });
        if (!response.ok) {
          throw new Error('API server declined the expense payload');
        }
        await syncWithDatabase();
        if (Platform.OS === 'web') {
          window.alert(`Successfully logged expense for "${selectedExpenseName}"!`);
        } else {
          Alert.alert('Expense Logged', `Successfully logged expense for "${selectedExpenseName}"!`);
        }
        setSelectedExpenseName('');
        setExpenseAmount('');
      } catch (err) {
        console.warn('MS SQL offline. Saving expense locally.', err.message);
        setExpenses([newExpense, ...expenses]);
        setDbStatus('offline');
        if (Platform.OS === 'web') {
          window.alert(`Successfully logged expense for "${selectedExpenseName}" (Offline).`);
        } else {
          Alert.alert('Expense Logged', `Successfully logged expense for "${selectedExpenseName}" (Offline).`);
        }
        setSelectedExpenseName('');
        setExpenseAmount('');
      }
    };

    const handleExpenseDelete = (id, expenseName) => {
      if (Platform.OS === 'web') {
        const choice = window.confirm(`Are you sure you want to delete this expense record for "${expenseName}"?`);
        if (choice) {
          executeExpenseDeletionApi(id);
        }
      } else {
        Alert.alert(
          'Delete Expense',
          `Are you sure you want to delete this expense record for "${expenseName}"?`,
          [
            { text: 'Cancel', style: 'cancel' },
            { text: 'Delete', style: 'destructive', onPress: () => executeExpenseDeletionApi(id) }
          ]
        );
      }
    };

    const executeExpenseDeletionApi = async id => {
      try {
        const response = await fetch(`${API_URL}/expenses/${id}`, {
          method: 'DELETE'
        });
        if (response.ok) {
          await syncWithDatabase();
          if (Platform.OS === 'web') {
            window.alert('Expense record deleted securely.');
          } else {
            Alert.alert('Deleted', 'Expense record deleted securely.');
          }
        } else {
          throw new Error('API server rejected DELETE request');
        }
      } catch (err) {
        console.warn('SQL deletion unavailable. Removing locally.', err.message);
        setExpenses(expenses.filter(e => e.id !== id));
      }
    };

    // --- EXPENSES TAB RENDER ---
    const renderExpensesTab = () => {
      return /*#__PURE__*/<View style={styles.tabContentContainer}>{/*#__PURE__*/<Text style={styles.sectionHeaderLabel}>Record New Expense</Text>}{/*#__PURE__*/<View style={styles.formInputGroupCard}>{/*#__PURE__*/<View style={styles.inputFieldFrame}>{/*#__PURE__*/<Text style={styles.inputLabel}>Expenses Category {/*#__PURE__*/<Text style={styles.mandatoryStar}>*</Text>}</Text>}{/*#__PURE__*/<TouchableOpacity onPress={() => setPicklistConfig({
                  title: 'Select Expense Category',
                  options: expenseAccounts,
                  current: selectedExpenseName,
                  onSelect: setSelectedExpenseName
                })} style={styles.picklistTriggerButton}>{/*#__PURE__*/<View style={styles.picklistTriggerLeft}>{/*#__PURE__*/<Ionicons name="wallet-outline" size={18} color="#818CF8" style={{
                      marginRight: 10
                    }} />}{/*#__PURE__*/<Text style={[styles.picklistTriggerValueText, !selectedExpenseName && {
                      color: '#475569'
                    }]}>{selectedExpenseName || 'Select Expense category...'}</Text>}</View>}{/*#__PURE__*/<Ionicons name="chevron-down" size={16} color="#64748B" />}</TouchableOpacity>}</View>}{/*#__PURE__*/<View style={styles.inputFieldFrame}>{/*#__PURE__*/<Text style={styles.inputLabel}>Expense Date {/*#__PURE__*/<Text style={styles.mandatoryStar}>*</Text>}</Text>}{/*#__PURE__*/<TouchableOpacity onPress={() => {
                  setCalendarMonth(new Date(selectedExpenseDate));
                  setCalendarTarget('expenseDate');
                }} style={styles.picklistTriggerButton}>{/*#__PURE__*/<View style={styles.picklistTriggerLeft}>{/*#__PURE__*/<Ionicons name="calendar-outline" size={18} color="#F43F5E" style={{
                      marginRight: 10
                    }} />}{/*#__PURE__*/<Text style={styles.picklistTriggerValueText}>{formatDateHuman(selectedExpenseDate)}</Text>}</View>}{/*#__PURE__*/<Ionicons name="calendar" size={16} color="#64748B" />}</TouchableOpacity>}</View>}{/*#__PURE__*/<View style={styles.inputFieldFrame}>{/*#__PURE__*/<Text style={styles.inputLabel}>Expense Amount (₹) {/*#__PURE__*/<Text style={styles.mandatoryStar}>*</Text>}</Text>}{/*#__PURE__*/<View style={styles.inputBoxWrapper}>{/*#__PURE__*/<Text style={styles.currencySymbolPreText}>₹</Text>}{/*#__PURE__*/<TextInput style={[styles.formTextInput, {
                        paddingLeft: 6,
                        fontWeight: '700',
                        fontSize: 16,
                        color: '#EF4444'
                      }]} placeholder="Enter amount (e.g. 500)" placeholderTextColor="#475569" keyboardType="numeric" value={expenseAmount} onChangeText={setExpenseAmount} />}</View>}</View>}{/*#__PURE__*/<TouchableOpacity onPress={handleExpenseSubmit} style={[styles.completeCheckInButton, {
                marginTop: 8
              }]}>{/*#__PURE__*/<Ionicons name="card-outline" size={20} color="#FFFFFF" style={{
                  marginRight: 8
                }} />}{/*#__PURE__*/<Text style={styles.completeCheckInButtonText}>Record Expense</Text>}</TouchableOpacity>}</View>}{/*#__PURE__*/<Text style={styles.sectionHeaderLabel}>Logged Expenses Ledger</Text>}{expenses.length === 0 ? /*#__PURE__*/<View style={styles.noBookingsPlaceholderCard}>{/*#__PURE__*/<Ionicons name="receipt-outline" size={40} color="#334155" style={{
                marginBottom: 10
              }} />}{/*#__PURE__*/<Text style={styles.noBookingsPlaceholderText}>No expenses logged yet.</Text>}</View> : /*#__PURE__*/<View style={{
              gap: 10
            }}>{expenses.map(exp => /*#__PURE__*/<View key={exp.id} style={{
                  flexDirection: 'row',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  paddingVertical: 14,
                  paddingHorizontal: 16,
                  backgroundColor: '#0F172A',
                  borderRadius: 12,
                  borderWidth: 1,
                  borderColor: '#1E293B',
                  marginBottom: 4,
                  position: 'relative'
                }}>{/*#__PURE__*/<View style={{
                  flexDirection: 'row',
                  alignItems: 'center',
                  flex: 1,
                  marginRight: 12
                }}>{/*#__PURE__*/<View style={{
                    width: 40,
                    height: 40,
                    borderRadius: 20,
                    backgroundColor: 'rgba(239, 68, 68, 0.12)',
                    alignItems: 'center',
                    justifyContent: 'center',
                    marginRight: 12
                  }}>{/*#__PURE__*/<Ionicons name="card" size={20} color="#EF4444" />}</View>}{/*#__PURE__*/<View style={{
                    flex: 1
                  }}>{/*#__PURE__*/<Text style={{
                      fontSize: 15,
                      fontWeight: '700',
                      color: '#F1F5F9',
                      marginBottom: 3
                    }}>{exp.expenseName}</Text>}{/*#__PURE__*/<View style={{
                      flexDirection: 'row',
                      alignItems: 'center',
                      flexWrap: 'wrap',
                      gap: 8
                    }}>{/*#__PURE__*/<View style={{
                        flexDirection: 'row',
                        alignItems: 'center'
                      }}>{/*#__PURE__*/<Ionicons name="calendar-outline" size={12} color="#94A3B8" style={{
                          marginRight: 4
                        }} />}{/*#__PURE__*/<Text style={{
                          fontSize: 11,
                          color: '#94A3B8'
                        }}>{formatDateHuman(exp.expenseDate)}</Text>}</View>}{/*#__PURE__*/<View style={{
                        flexDirection: 'row',
                        alignItems: 'center'
                      }}>{/*#__PURE__*/<Ionicons name="time-outline" size={12} color="#64748B" style={{
                          marginRight: 4
                        }} />}{/*#__PURE__*/<Text style={{
                          fontSize: 10,
                          color: '#64748B'
                        }}>{exp.createdLogged}</Text>}</View>}</View>}</View>}</View>}{/*#__PURE__*/<View style={{
                  flexDirection: 'row',
                  alignItems: 'center'
                }}>{/*#__PURE__*/<View style={{
                    alignItems: 'flex-end',
                    marginRight: 10
                  }}>{/*#__PURE__*/<Text style={{
                      fontSize: 15,
                      fontWeight: '800',
                      color: '#EF4444',
                      fontFamily: 'monospace'
                    }}>-₹{Number(exp.amount || 0).toLocaleString('en-IN')}</Text>}{/*#__PURE__*/<View style={{
                      paddingHorizontal: 6,
                      paddingVertical: 2,
                      borderRadius: 4,
                      backgroundColor: 'rgba(239, 68, 68, 0.08)',
                      marginTop: 4
                    }}>{/*#__PURE__*/<Text style={{
                        fontSize: 9,
                        fontWeight: '700',
                        color: '#EF4444'
                      }}>DEBITED</Text>}</View>}</View>}{(userRole === 'ADMIN' || userRole === 'MANAGER') && /*#__PURE__*/<TouchableOpacity onPress={() => handleExpenseDelete(exp.id, exp.expenseName)} style={{
                    width: 32,
                    height: 32,
                    borderRadius: 16,
                    backgroundColor: 'rgba(239, 68, 68, 0.08)',
                    alignItems: 'center',
                    justifyContent: 'center',
                    marginLeft: 2
                  }}>{/*#__PURE__*/<Ionicons name="trash-outline" size={15} color="#EF4444" />}</TouchableOpacity>}</View>}</View>)}</View>}</View>;
    };

    // --- ADMIN PASSWORD MODAL POPUP ---
    const renderAdminPasswordModal = () => {
      if (!isAdminPasswordModalVisible) return null;
      return /*#__PURE__*/<Modal visible={true} transparent={true} animationType="fade">{/*#__PURE__*/<View style={styles.modalOverlay}>{/*#__PURE__*/<View style={styles.passwordModalCard}>{/*#__PURE__*/<View style={styles.passwordModalHeader}>{/*#__PURE__*/<Ionicons name="lock-closed" size={20} color="#6366F1" style={{
                marginRight: 8
              }} />}{/*#__PURE__*/<Text style={styles.passwordModalTitle}>Elevate to Admin</Text>}</View>}{/*#__PURE__*/<Text style={styles.passwordModalDesc}>Enter the administrator passcode to activate dashboard deletion capabilities.</Text>}{/*#__PURE__*/<View style={[styles.inputBoxWrapper, {
              marginBottom: 16
            }]}>{/*#__PURE__*/<Ionicons name="keypad-outline" size={18} color="#64748B" style={styles.inputBoxIcon} />}{/*#__PURE__*/<TextInput style={styles.formTextInput} placeholder="Passcode" placeholderTextColor="#475569" secureTextEntry={true} keyboardType="number-pad" value={enteredPassword} onChangeText={setEnteredPassword} />}</View>}{/*#__PURE__*/<View style={styles.passwordModalActions}>{/*#__PURE__*/<TouchableOpacity onPress={() => {
                setIsAdminPasswordModalVisible(false);
                setEnteredPassword('');
              }} style={styles.passwordModalCancelBtn}>{/*#__PURE__*/<Text style={styles.passwordModalCancelText}>Cancel</Text>}</TouchableOpacity>}{/*#__PURE__*/<TouchableOpacity onPress={() => {
                if (enteredPassword === '473800') {
                  setUserRole('ADMIN');
                  setIsAdminPasswordModalVisible(false);
                  setEnteredPassword('');
                  Alert.alert('Access Granted', 'You are now logged in as ADMIN.');
                } else {
                  Alert.alert('Access Denied', 'Invalid passcode. Please try again.');
                }
              }} style={styles.passwordModalConfirmBtn}>{/*#__PURE__*/<Text style={styles.passwordModalConfirmText}>Verify</Text>}</TouchableOpacity>}</View>}</View>}</View>}</Modal>;
    };

    // --- DELETE CONFIRMATION MODAL POPUP ---
    const renderDeleteConfirmModal = () => {
      if (!deleteConfirmConfig) return null;
      return /*#__PURE__*/<Modal visible={true} transparent={true} animationType="fade">{/*#__PURE__*/<View style={styles.modalOverlay}>{/*#__PURE__*/<View style={styles.passwordModalCard}>{/*#__PURE__*/<View style={styles.passwordModalHeader}>{/*#__PURE__*/<Ionicons name="trash-outline" size={20} color="#F43F5E" style={{
                marginRight: 8
              }} />}{/*#__PURE__*/<Text style={styles.passwordModalTitle}>Cancel Check-In</Text>}</View>}{/*#__PURE__*/<Text style={styles.passwordModalDesc}>Are you sure you want to cancel the registration for guest {/*#__PURE__*/<Text style={{
                color: '#F8FAFC',
                fontWeight: '700'
              }}>"{deleteConfirmConfig.guestName}"</Text>}? This action is permanent.</Text>}{/*#__PURE__*/<View style={styles.passwordModalActions}>{/*#__PURE__*/<TouchableOpacity onPress={() => setDeleteConfirmConfig(null)} style={styles.passwordModalCancelBtn}>{/*#__PURE__*/<Text style={styles.passwordModalCancelText}>No, Keep</Text>}</TouchableOpacity>}{/*#__PURE__*/<TouchableOpacity onPress={async () => {
                const id = deleteConfirmConfig.id;
                setDeleteConfirmConfig(null);
                await executeBookingDeletionApi(id);
              }} style={[styles.passwordModalConfirmBtn, {
                backgroundColor: '#F43F5E'
              }]}>{/*#__PURE__*/<Text style={styles.passwordModalConfirmText}>Yes, Delete</Text>}</TouchableOpacity>}</View>}</View>}</View>}</Modal>;
    };

    // --- STATS VALUES FOR DASHBOARD ---
    const totalOccupiedCount = filteredBookings.length;
    const totalGuestsCount = filteredBookings.reduce((acc, b) => acc + b.numGuests, 0);
    const totalDailyRevenue = filteredBookings.reduce((acc, b) => acc + b.amountPaid, 0);

    // Generates horizontal calendar items (Today and nearby 8 days)
    const renderHorizontalDateBar = () => {
      const dates = [];
      const base = new Date();
      // back 2 days
      base.setDate(base.getDate() - 2);
      for (let i = 0; i < 10; i++) {
        const y = base.getFullYear();
        const m = String(base.getMonth() + 1).padStart(2, '0');
        const d = String(base.getDate()).padStart(2, '0');
        const dateStr = `${y}-${m}-${d}`;
        const dayName = base.toLocaleDateString('en-US', {
          weekday: 'short'
        });
        const dayNum = base.getDate();
        const isSelected = dateStr === dashboardFilterDate;
        const isToday = dateStr === getTodayString();
        dates.push(/*#__PURE__*/<TouchableOpacity onPress={() => setDashboardFilterDate(dateStr)} style={[styles.dateBarItem, isSelected && styles.dateBarItemSelected, isToday && !isSelected && styles.dateBarItemToday]} key={dateStr}>{/*#__PURE__*/<Text style={[styles.dateBarDayName, isSelected && styles.dateBarTextSelected, isToday && !isSelected && styles.dateBarTextToday]}>{dayName}</Text>}{/*#__PURE__*/<Text style={[styles.dateBarDayNum, isSelected && styles.dateBarTextSelected, isToday && !isSelected && styles.dateBarTextToday]}>{dayNum}</Text>}{isToday && /*#__PURE__*/<View style={[styles.todayIndicatorDot, isSelected && styles.todayIndicatorDotSelected]} />}</TouchableOpacity>);
        base.setDate(base.getDate() + 1);
      }
      return /*#__PURE__*/<View style={styles.dateBarContainer}>{/*#__PURE__*/<ScrollView horizontal={true} showsHorizontalScrollIndicator={false} contentContainerStyle={styles.dateBarScroll}>{dates}</ScrollView>}{/*#__PURE__*/<TouchableOpacity onPress={() => {
          setCalendarMonth(new Date(dashboardFilterDate));
          setCalendarTarget('dashboard');
        }} style={styles.customDateIconBtn}>{/*#__PURE__*/<Ionicons name="calendar" size={22} color="#818CF8" />}</TouchableOpacity>}</View>;
    };

    // Helper to color-code booking modes on dashboard cards
    const getBookingModeColors = mode => {
      if (!mode) return {
        bg: 'rgba(100, 116, 139, 0.15)',
        text: '#94A3B8'
      };
      if (mode.includes('Booking.com')) return {
        bg: 'rgba(37, 99, 235, 0.15)',
        text: '#3B82F6'
      };
      if (mode.includes('Expedia')) return {
        bg: 'rgba(219, 39, 119, 0.15)',
        text: '#EC4899'
      };
      if (mode.includes('Airbnb')) return {
        bg: 'rgba(239, 68, 68, 0.15)',
        text: '#F87171'
      };
      if (mode.includes('Website')) return {
        bg: 'rgba(16, 185, 129, 0.15)',
        text: '#34D399'
      };
      if (mode.includes('Walk-In')) return {
        bg: 'rgba(124, 58, 237, 0.15)',
        text: '#A78BFA'
      };
      if (mode.includes('Corporate')) return {
        bg: 'rgba(245, 158, 11, 0.15)',
        text: '#FBBF24'
      };
      return {
        bg: 'rgba(99, 102, 241, 0.15)',
        text: '#818CF8'
      };
    };
    return /*#__PURE__*/<SafeAreaView style={styles.safeContainer}>{/*#__PURE__*/<StatusBar barStyle="light-content" backgroundColor="#0F172A" />}{/*#__PURE__*/<View style={styles.appShellRow}>{(!isNarrow || !sidebarCollapsed) && /*#__PURE__*/<View style={[styles.sidebar, isNarrow && styles.sidebarOverlay]}>{/*#__PURE__*/<View style={styles.sidebarHeader}>{/*#__PURE__*/<MaterialCommunityIcons name="office-building" size={26} color="#6366F1" />}{/*#__PURE__*/<View style={{
              marginLeft: 10,
              flex: 1
            }}>{/*#__PURE__*/<Text style={styles.sidebarBrandTitle}>Biriyom'z</Text>}{/*#__PURE__*/<Text style={styles.sidebarBrandSub}>Residency</Text>}</View>}{isNarrow && /*#__PURE__*/<TouchableOpacity onPress={() => setSidebarCollapsed(true)} style={styles.sidebarCloseBtn}>{/*#__PURE__*/<Ionicons name="close" size={20} color="#94A3B8" />}</TouchableOpacity>}</View>}{/*#__PURE__*/<View style={styles.sidebarDbBadge}>{/*#__PURE__*/<View style={[styles.networkStatusIndicatorDot, dbStatus === 'online' && styles.networkStatusDotOnline, dbStatus === 'connecting' && styles.networkStatusDotConnecting, dbStatus === 'offline' && styles.networkStatusDotOffline]} />}{/*#__PURE__*/<Text style={styles.headerNetworkText}>{dbStatus === 'online' ? 'SQL Sync Online' : dbStatus === 'connecting' ? 'Connecting...' : 'Local Buffer'}</Text>}</View>}{/*#__PURE__*/<View style={styles.sidebarNav}>{/*#__PURE__*/<Text style={styles.sidebarNavLabel}>NAVIGATION</Text>}{/*#__PURE__*/<TouchableOpacity onPress={() => {
              setActiveTab('dashboard');
              if (isNarrow) setSidebarCollapsed(true);
            }} style={[styles.sidebarNavItem, activeTab === 'dashboard' && styles.sidebarNavItemActive]}>{/*#__PURE__*/<Ionicons name={activeTab === 'dashboard' ? 'grid' : 'grid-outline'} size={18} color={activeTab === 'dashboard' ? '#818CF8' : '#64748B'} />}{/*#__PURE__*/<Text style={[styles.sidebarNavText, activeTab === 'dashboard' && styles.sidebarNavTextActive]}>Dashboard</Text>}</TouchableOpacity>}{/*#__PURE__*/<TouchableOpacity onPress={() => {
              setActiveTab('checkin');
              if (isNarrow) setSidebarCollapsed(true);
            }} style={[styles.sidebarNavItem, activeTab === 'checkin' && styles.sidebarNavItemActive]}>{/*#__PURE__*/<Ionicons name={activeTab === 'checkin' ? 'person-add' : 'person-add-outline'} size={18} color={activeTab === 'checkin' ? '#818CF8' : '#64748B'} />}{/*#__PURE__*/<Text style={[styles.sidebarNavText, activeTab === 'checkin' && styles.sidebarNavTextActive]}>Check-In</Text>}</TouchableOpacity>}{/*#__PURE__*/<TouchableOpacity onPress={() => {
              setActiveTab('bookings');
              if (isNarrow) setSidebarCollapsed(true);
            }} style={[styles.sidebarNavItem, activeTab === 'bookings' && styles.sidebarNavItemActive]}>{/*#__PURE__*/<Ionicons name={activeTab === 'bookings' ? 'book' : 'book-outline'} size={18} color={activeTab === 'bookings' ? '#818CF8' : '#64748B'} />}{/*#__PURE__*/<Text style={[styles.sidebarNavText, activeTab === 'bookings' && styles.sidebarNavTextActive]}>Bookings</Text>}</TouchableOpacity>}{/*#__PURE__*/<TouchableOpacity onPress={() => {
              setActiveTab('expenses');
              if (isNarrow) setSidebarCollapsed(true);
            }} style={[styles.sidebarNavItem, activeTab === 'expenses' && styles.sidebarNavItemActive]}>{/*#__PURE__*/<Ionicons name={activeTab === 'expenses' ? 'wallet' : 'wallet-outline'} size={18} color={activeTab === 'expenses' ? '#818CF8' : '#64748B'} />}{/*#__PURE__*/<Text style={[styles.sidebarNavText, activeTab === 'expenses' && styles.sidebarNavTextActive]}>Expenses</Text>}</TouchableOpacity>}</View>}{/*#__PURE__*/<View style={styles.sidebarFooter}>{/*#__PURE__*/<TouchableOpacity onPress={handleRoleToggle} style={[styles.sidebarRoleBadge, userRole === 'ADMIN' ? styles.roleBadgeAdmin : styles.roleBadgeManager]}>{/*#__PURE__*/<Ionicons name={userRole === 'ADMIN' ? 'shield-checkmark' : 'person'} size={14} color={userRole === 'ADMIN' ? '#34D399' : '#818CF8'} style={{
                marginRight: 6
              }} />}{/*#__PURE__*/<Text style={[styles.sidebarRoleText, userRole === 'ADMIN' ? styles.roleBadgeTextAdmin : styles.roleBadgeTextManager]}>{userRole}</Text>}</TouchableOpacity>}{/*#__PURE__*/<TouchableOpacity onPress={() => {
              if (Platform.OS === 'web') {
                window.alert(`Biriyom'z Residency\r\nVersion 1.5.0\r\nMS SQL Integration\r\nAPI: ${API_URL}\r\nRole: ${userRole}\r\nDB: ${dbStatus.toUpperCase()}`);
              } else {
                Alert.alert("Biriyom'z Residency", `Version 1.5.0\r\nSecure MS SQL Database Integration\r\nAPI: ${API_URL}\r\nRole: ${userRole}\r\nStatus: ${dbStatus.toUpperCase()}`);
              }
            }} style={styles.sidebarInfoBtn}>{/*#__PURE__*/<Ionicons name="information-circle-outline" size={18} color="#64748B" />}{/*#__PURE__*/<Text style={styles.sidebarInfoText}>About</Text>}</TouchableOpacity>}</View>}</View>}{isNarrow && !sidebarCollapsed && /*#__PURE__*/<TouchableOpacity style={styles.sidebarBackdrop} activeOpacity={1} onPress={() => setSidebarCollapsed(true)} />}{/*#__PURE__*/<View style={styles.mainContentArea}>{/*#__PURE__*/<View style={styles.appHeaderBar}>{/*#__PURE__*/<View style={styles.appHeaderLogoContainer}>{isNarrow && /*#__PURE__*/<TouchableOpacity onPress={() => setSidebarCollapsed(false)} style={styles.hamburgerBtn}>{/*#__PURE__*/<Ionicons name="menu" size={24} color="#F8FAFC" />}</TouchableOpacity>}{/*#__PURE__*/<MaterialCommunityIcons name="office-building" size={24} color="#6366F1" />}{/*#__PURE__*/<View style={{
                marginLeft: 6
              }}>{/*#__PURE__*/<Text style={styles.appHeaderTitle}>Biriyom'z Residency</Text>}</View>}</View>}{/*#__PURE__*/<View style={styles.headerRightActions}>{/*#__PURE__*/<TouchableOpacity onPress={handleRoleToggle} style={[styles.roleBadgeHeaderButton, userRole === 'ADMIN' ? styles.roleBadgeAdmin : styles.roleBadgeManager]}>{/*#__PURE__*/<Ionicons name={userRole === 'ADMIN' ? 'shield-checkmark' : 'person'} size={12} color={userRole === 'ADMIN' ? '#34D399' : '#818CF8'} style={{
                  marginRight: 4
                }} />}{/*#__PURE__*/<Text style={[styles.roleBadgeText, userRole === 'ADMIN' ? styles.roleBadgeTextAdmin : styles.roleBadgeTextManager]}>{userRole}</Text>}</TouchableOpacity>}{/*#__PURE__*/<TouchableOpacity onPress={() => {
                if (Platform.OS === 'web') {
                  window.alert(`Biriyom'z Residency\r\nVersion 1.5.0\r\nAPI: ${API_URL}\r\nRole: ${userRole}\r\nDB: ${dbStatus.toUpperCase()}`);
                } else {
                  Alert.alert("Biriyom'z Residency", `Version 1.5.0\r\nSecure MS SQL Database Integration\r\nAPI: ${API_URL}\r\nRole: ${userRole}\r\nStatus: ${dbStatus.toUpperCase()}`);
                }
              }} style={styles.infoBtn}>{/*#__PURE__*/<Ionicons name="information-circle-outline" size={24} color="#94A3B8" />}</TouchableOpacity>}</View>}</View>}{/*#__PURE__*/<ScrollView style={styles.mainScroll} contentContainerStyle={styles.mainScrollContent}>{activeTab === 'dashboard' ?
            /*#__PURE__*/
            /* ==================================== */
            /* --------- DASHBOARD SCREEN --------- */
            /* ==================================== */
            <View style={styles.tabContentContainer}>{/*#__PURE__*/<Text style={styles.sectionHeaderLabel}>Operational Timeline</Text>}{renderHorizontalDateBar()}{/*#__PURE__*/<View style={styles.activeFilterBanner}>{/*#__PURE__*/<Ionicons name="time-outline" size={18} color="#818CF8" />}{/*#__PURE__*/<Text style={styles.activeFilterText}>Active Occupancy on {/*#__PURE__*/<Text style={styles.activeFilterBold}>{formatDateHuman(dashboardFilterDate)}</Text>}</Text>}</View>}{/*#__PURE__*/<View style={styles.statsGrid}>{/*#__PURE__*/<View style={styles.statSquareCard}>{/*#__PURE__*/<View style={[styles.statIconFrame, {
                    backgroundColor: 'rgba(99, 102, 241, 0.15)'
                  }]}>{/*#__PURE__*/<Ionicons name="bed" size={20} color="#818CF8" />}</View>}{/*#__PURE__*/<Text style={styles.statBigValue}>{totalOccupiedCount}</Text>}{/*#__PURE__*/<Text style={styles.statLabel}>Rooms Busy</Text>}{/*#__PURE__*/<Text style={styles.statSubLabel}>({Math.round(totalOccupiedCount / ROOMS.length * 100)}% Occupancy)</Text>}</View>}{/*#__PURE__*/<View style={styles.statSquareCard}>{/*#__PURE__*/<View style={[styles.statIconFrame, {
                    backgroundColor: 'rgba(16, 185, 129, 0.15)'
                  }]}>{/*#__PURE__*/<Ionicons name="people" size={20} color="#34D399" />}</View>}{/*#__PURE__*/<Text style={styles.statBigValue}>{totalGuestsCount}</Text>}{/*#__PURE__*/<Text style={styles.statLabel}>Active Guests</Text>}{/*#__PURE__*/<Text style={styles.statSubLabel}>In house now</Text>}</View>}{/*#__PURE__*/<View style={styles.statSquareCard}>{/*#__PURE__*/<View style={[styles.statIconFrame, {
                    backgroundColor: 'rgba(245, 158, 11, 0.15)'
                  }]}>{/*#__PURE__*/<FontAwesome5 name="money-bill-wave" size={16} color="#FBBF24" />}</View>}{/*#__PURE__*/<Text style={[styles.statBigValue, {
                    color: '#FBBF24'
                  }]}>₹{totalDailyRevenue}</Text>}{/*#__PURE__*/<Text style={styles.statLabel}>Live Revenue</Text>}{/*#__PURE__*/<Text style={styles.statSubLabel}>From operations</Text>}</View>}</View>}{/*#__PURE__*/<TouchableOpacity onPress={downloadReport} style={styles.downloadReportBarButton}>{/*#__PURE__*/<FontAwesome5 name="file-excel" size={18} color="#FFFFFF" />}{/*#__PURE__*/<Text style={styles.downloadReportButtonText}>Download Occupancy Report (Excel/CSV)</Text>}</TouchableOpacity>}{/*#__PURE__*/<Text style={styles.sectionHeaderLabel}>Live Room Ledger</Text>}{filteredBookings.length === 0 ? /*#__PURE__*/<View style={styles.emptyCardContainer}>{/*#__PURE__*/<MaterialCommunityIcons name="clipboard-text-search-outline" size={54} color="#475569" />}{/*#__PURE__*/<Text style={styles.emptyTitle}>All Rooms Vacant</Text>}{/*#__PURE__*/<Text style={styles.emptyDesc}>No active guest check-ins exist for this date.</Text>}{/*#__PURE__*/<TouchableOpacity onPress={() => setActiveTab('checkin')} style={styles.emptyCtaButton}>{/*#__PURE__*/<Ionicons name="add" size={20} color="#FFFFFF" />}{/*#__PURE__*/<Text style={styles.emptyCtaText}>Check In A Guest Now</Text>}</TouchableOpacity>}</View> : filteredBookings.map(b => {
                const roomDetails = ROOMS.find(r => r.number === b.roomNumber);
                const modeColors = getBookingModeColors(b.bookingMode);
                return /*#__PURE__*/<View style={styles.guestDetailCard} key={b.id}>{/*#__PURE__*/<View style={styles.guestCardHeader}>{/*#__PURE__*/<View style={styles.guestRoomLabelGroup}>{/*#__PURE__*/<View style={styles.roomBadgeFrame}>{/*#__PURE__*/<Text style={styles.roomBadgeText}>{b.roomNumber}</Text>}</View>}{/*#__PURE__*/<View style={{
                        marginLeft: 12
                      }}>{/*#__PURE__*/<Text style={styles.guestRoomClass}>{b.roomType || roomDetails?.type || 'Standard Room'}</Text>}{/*#__PURE__*/<Text style={styles.guestRoomFloor}>{roomDetails?.floor || 'Main Block'}</Text>}</View>}</View>}{/*#__PURE__*/<View style={{
                      alignItems: 'flex-end'
                    }}>{/*#__PURE__*/<View style={[styles.stayTypeBadge, b.isPartialDay ? styles.stayTypeBadgePartial : styles.stayTypeBadgeFull, {
                        marginBottom: 4
                      }]}>{/*#__PURE__*/<Text style={[styles.stayTypeBadgeText, b.isPartialDay ? styles.stayTypeBadgeTextPartial : styles.stayTypeBadgeTextFull]}>{b.isPartialDay ? 'Partial Day' : 'Full Stay'}</Text>}</View>}{/*#__PURE__*/<View style={[styles.bookingModeBadge, {
                        backgroundColor: modeColors.bg,
                        borderColor: modeColors.bg
                      }]}>{/*#__PURE__*/<Text style={[styles.bookingModeBadgeText, {
                          color: modeColors.text
                        }]}>{b.bookingMode || 'Direct Walk-In'}</Text>}</View>}</View>}</View>}{/*#__PURE__*/<View style={styles.guestCardDivider} />}{/*#__PURE__*/<View style={styles.guestCardBody}>{/*#__PURE__*/<View style={styles.detailDataRow}>{/*#__PURE__*/<Ionicons name="keypad-outline" size={18} color="#94A3B8" style={styles.detailIcon} />}{/*#__PURE__*/<View style={{
                        flex: 1
                      }}>{/*#__PURE__*/<Text style={styles.detailLabelText}>Registration ID</Text>}{/*#__PURE__*/<Text style={[styles.detailValueText, {
                          fontFamily: 'monospace',
                          fontSize: 12,
                          color: '#818CF8'
                        }]}>{b.id}</Text>}</View>}</View>}{/*#__PURE__*/<View style={styles.detailDataRow}>{/*#__PURE__*/<Ionicons name="person-circle-outline" size={18} color="#94A3B8" style={styles.detailIcon} />}{/*#__PURE__*/<View style={{
                        flex: 1
                      }}>{/*#__PURE__*/<Text style={styles.detailLabelText}>Primary Guest Name</Text>}{/*#__PURE__*/<Text style={styles.detailValueText}>{b.guestName}</Text>}</View>}</View>}{/*#__PURE__*/<View style={styles.detailDataRow}>{/*#__PURE__*/<Ionicons name="people-outline" size={18} color="#94A3B8" style={styles.detailIcon} />}{/*#__PURE__*/<View style={{
                        flex: 1
                      }}>{/*#__PURE__*/<Text style={styles.detailLabelText}>Total Group Count</Text>}{/*#__PURE__*/<Text style={styles.detailValueText}>{b.numGuests} Guest{b.numGuests > 1 ? 's' : ''}</Text>}</View>}</View>}{/*#__PURE__*/<View style={styles.detailDataRow}>{/*#__PURE__*/<Ionicons name="call-outline" size={18} color="#94A3B8" style={styles.detailIcon} />}{/*#__PURE__*/<View style={{
                        flex: 1
                      }}>{/*#__PURE__*/<Text style={styles.detailLabelText}>Primary Mobile</Text>}{/*#__PURE__*/<Text style={styles.detailValueText}>{b.primaryMobile}</Text>}</View>}</View>}{/*#__PURE__*/<View style={styles.detailDataRow}>{/*#__PURE__*/<Ionicons name="call-outline" size={18} color="#94A3B8" style={styles.detailIcon} />}{/*#__PURE__*/<View style={{
                        flex: 1
                      }}>{/*#__PURE__*/<Text style={styles.detailLabelText}>Secondary Mobile</Text>}{/*#__PURE__*/<Text style={[styles.detailValueText, !b.secondaryMobile && {
                          color: '#475569',
                          fontStyle: 'italic'
                        }]}>{b.secondaryMobile || 'None Registered'}</Text>}</View>}</View>}{b.isPartialDay ? /*#__PURE__*/<View style={styles.detailDataRow}>{/*#__PURE__*/<Ionicons name="time-outline" size={18} color="#94A3B8" style={styles.detailIcon} />}{/*#__PURE__*/<View style={{
                        flex: 1
                      }}>{/*#__PURE__*/<Text style={styles.detailLabelText}>Hourly Block Schedule ({b.checkInTime} - {b.checkOutTime})</Text>}{/*#__PURE__*/<Text style={styles.detailValueText}>{formatDateShort(b.partialDate)} | {/*#__PURE__*/<Text style={{
                            color: '#F59E0B',
                            fontWeight: '700'
                          }}>{b.checkInTime} to {b.checkOutTime}</Text>}</Text>}</View>}</View> : /*#__PURE__*/<View style={styles.detailDataRow}>{/*#__PURE__*/<Ionicons name="calendar-outline" size={18} color="#94A3B8" style={styles.detailIcon} />}{/*#__PURE__*/<View style={{
                        flex: 1
                      }}>{/*#__PURE__*/<Text style={styles.detailLabelText}>Multi-Day Stay ({b.checkInTime} - {b.checkOutTime})</Text>}{/*#__PURE__*/<Text style={styles.detailValueText}>{formatDateShort(b.startDate)} to {formatDateShort(b.endDate)} | {/*#__PURE__*/<Text style={{
                            color: '#818CF8'
                          }}>In: {b.checkInTime} • Out: {b.checkOutTime}</Text>}</Text>}</View>}</View>}{/*#__PURE__*/<View style={styles.detailDataRow}>{/*#__PURE__*/<Ionicons name="globe-outline" size={18} color="#94A3B8" style={styles.detailIcon} />}{/*#__PURE__*/<View style={{
                        flex: 1
                      }}>{/*#__PURE__*/<Text style={styles.detailLabelText}>Booking Origin Channel</Text>}{/*#__PURE__*/<Text style={styles.detailValueText}>{b.bookingMode || 'Direct Walk-In'}</Text>}</View>}</View>}{/*#__PURE__*/<View style={styles.commentContainerBox}>{/*#__PURE__*/<View style={styles.commentHeaderRow}>{/*#__PURE__*/<MaterialCommunityIcons name="comment-text-outline" size={14} color="#FBBF24" />}{/*#__PURE__*/<Text style={styles.commentHeaderTitleText}>Special Comments & Requests</Text>}</View>}{/*#__PURE__*/<Text style={[styles.commentBodyText, !b.comments && {
                        color: '#475569',
                        fontStyle: 'italic'
                      }]}>{b.comments || 'No special requirements or notes registered.'}</Text>}</View>}</View>}{/*#__PURE__*/<View style={styles.guestCardFooter}>{/*#__PURE__*/<View style={styles.priceContainer}>{/*#__PURE__*/<Text style={styles.priceSubText}>Paid Amount</Text>}{/*#__PURE__*/<Text style={styles.priceMainText}>₹{b.amountPaid}</Text>}{b.paymentTo ? /*#__PURE__*/<Text style={{
                        fontSize: 10,
                        color: '#94A3B8',
                        marginTop: 2
                      }}>Paid to: {/*#__PURE__*/<Text style={{
                          color: '#10B981',
                          fontWeight: '700'
                        }}>{b.paymentTo}</Text>}</Text> : null}</View>}{/*#__PURE__*/<View style={styles.guestCardFooterRightActions}>{/*#__PURE__*/<TouchableOpacity onPress={() => handlePrintReceipt(b)} style={[styles.ledgerDeleteBtn, {
                        backgroundColor: 'rgba(99, 102, 241, 0.1)',
                        borderColor: 'rgba(99, 102, 241, 0.2)',
                        marginRight: 8
                      }]}>{/*#__PURE__*/<Ionicons name="print-outline" size={16} color="#818CF8" />}</TouchableOpacity>}{userRole === 'ADMIN' && /*#__PURE__*/<TouchableOpacity onPress={() => handleBookingDelete(b.id, b.guestName)} style={styles.ledgerDeleteBtn}>{/*#__PURE__*/<Ionicons name="trash-outline" size={16} color="#F43F5E" />}</TouchableOpacity>}{/*#__PURE__*/<View style={[styles.checkInLogFrame, {
                        marginLeft: 12
                      }]}>{/*#__PURE__*/<Text style={styles.checkInLogTitle}>Checked-In System Log</Text>}{/*#__PURE__*/<Text style={styles.checkInLogTime}>{b.checkInLogged || b.checkInTime}</Text>}</View>}</View>}</View>}</View>;
              })}{/*#__PURE__*/<Text style={styles.sectionHeaderLabel}>Upcoming Reservations (Pending Room)</Text>}{futureBookings.length === 0 ? /*#__PURE__*/<View style={[styles.emptyCardContainer, {
                backgroundColor: '#0B1120',
                borderColor: '#1E293B',
                opacity: 0.8
              }]}>{/*#__PURE__*/<Ionicons name="calendar-outline" size={40} color="#334155" />}{/*#__PURE__*/<Text style={[styles.emptyTitle, {
                  fontSize: 14,
                  marginTop: 10
                }]}>No Future Bookings</Text>}{/*#__PURE__*/<Text style={[styles.emptyDesc, {
                  fontSize: 12
                }]}>All current records have rooms assigned.</Text>}</View> : futureBookings.map(b => {
                const modeColors = getBookingModeColors(b.bookingMode);
                return /*#__PURE__*/<View style={[styles.guestDetailCard, {
                  borderColor: '#334155',
                  borderLeftColor: '#FBBF24',
                  borderLeftWidth: 4
                }]} key={b.id}>{/*#__PURE__*/<View style={styles.guestCardHeader}>{/*#__PURE__*/<View style={styles.guestRoomLabelGroup}>{/*#__PURE__*/<View style={[styles.roomBadgeFrame, {
                        backgroundColor: '#FBBF24'
                      }]}>{/*#__PURE__*/<Text style={[styles.roomBadgeText, {
                          color: '#0F172A'
                        }]}>TBD</Text>}</View>}{/*#__PURE__*/<View style={{
                        marginLeft: 12
                      }}>{/*#__PURE__*/<Text style={styles.guestRoomClass}>{b.roomType || 'Standard Room'}</Text>}{/*#__PURE__*/<Text style={[styles.guestRoomFloor, {
                          color: '#FBBF24'
                        }]}>Reservation Only</Text>}</View>}</View>}{/*#__PURE__*/<View style={{
                      alignItems: 'flex-end'
                    }}>{/*#__PURE__*/<View style={[styles.stayTypeBadge, b.isPartialDay ? styles.stayTypeBadgePartial : styles.stayTypeBadgeFull, {
                        marginBottom: 4
                      }]}>{/*#__PURE__*/<Text style={[styles.stayTypeBadgeText, b.isPartialDay ? styles.stayTypeBadgeTextPartial : styles.stayTypeBadgeTextFull]}>{b.isPartialDay ? 'Partial Day' : 'Full Stay'}</Text>}</View>}{/*#__PURE__*/<View style={[styles.bookingModeBadge, {
                        backgroundColor: modeColors.bg,
                        borderColor: modeColors.bg
                      }]}>{/*#__PURE__*/<Text style={[styles.bookingModeBadgeText, {
                          color: modeColors.text
                        }]}>{b.bookingMode || 'Direct Walk-In'}</Text>}</View>}</View>}</View>}{/*#__PURE__*/<View style={styles.guestCardDivider} />}{/*#__PURE__*/<View style={styles.guestCardBody}>{/*#__PURE__*/<View style={styles.detailDataRow}>{/*#__PURE__*/<Ionicons name="keypad-outline" size={18} color="#94A3B8" style={styles.detailIcon} />}{/*#__PURE__*/<View style={{
                        flex: 1
                      }}>{/*#__PURE__*/<Text style={styles.detailLabelText}>Registration ID</Text>}{/*#__PURE__*/<Text style={[styles.detailValueText, {
                          fontFamily: 'monospace',
                          fontSize: 12,
                          color: '#818CF8'
                        }]}>{b.id}</Text>}</View>}</View>}{/*#__PURE__*/<View style={styles.detailDataRow}>{/*#__PURE__*/<Ionicons name="person-circle-outline" size={18} color="#94A3B8" style={styles.detailIcon} />}{/*#__PURE__*/<View style={{
                        flex: 1
                      }}>{/*#__PURE__*/<Text style={styles.detailLabelText}>Primary Guest Name</Text>}{/*#__PURE__*/<Text style={styles.detailValueText}>{b.guestName}</Text>}</View>}</View>}{/*#__PURE__*/<View style={styles.detailDataRow}>{/*#__PURE__*/<Ionicons name="people-outline" size={18} color="#94A3B8" style={styles.detailIcon} />}{/*#__PURE__*/<View style={{
                        flex: 1
                      }}>{/*#__PURE__*/<Text style={styles.detailLabelText}>Total Group Count</Text>}{/*#__PURE__*/<Text style={styles.detailValueText}>{b.numGuests} Guest{b.numGuests > 1 ? 's' : ''}</Text>}</View>}</View>}{/*#__PURE__*/<View style={styles.detailDataRow}>{/*#__PURE__*/<Ionicons name="call-outline" size={18} color="#94A3B8" style={styles.detailIcon} />}{/*#__PURE__*/<View style={{
                        flex: 1
                      }}>{/*#__PURE__*/<Text style={styles.detailLabelText}>Primary Mobile</Text>}{/*#__PURE__*/<Text style={styles.detailValueText}>{b.primaryMobile}</Text>}</View>}</View>}{/*#__PURE__*/<View style={styles.detailDataRow}>{/*#__PURE__*/<Ionicons name="call-outline" size={18} color="#94A3B8" style={styles.detailIcon} />}{/*#__PURE__*/<View style={{
                        flex: 1
                      }}>{/*#__PURE__*/<Text style={styles.detailLabelText}>Secondary Mobile</Text>}{/*#__PURE__*/<Text style={[styles.detailValueText, !b.secondaryMobile && {
                          color: '#475569',
                          fontStyle: 'italic'
                        }]}>{b.secondaryMobile || 'None Registered'}</Text>}</View>}</View>}{b.isPartialDay ? /*#__PURE__*/<View style={styles.detailDataRow}>{/*#__PURE__*/<Ionicons name="time-outline" size={18} color="#94A3B8" style={styles.detailIcon} />}{/*#__PURE__*/<View style={{
                        flex: 1
                      }}>{/*#__PURE__*/<Text style={styles.detailLabelText}>Reserved Schedule</Text>}{/*#__PURE__*/<Text style={styles.detailValueText}>{formatDateHuman(b.partialDate)} | {b.checkInTime} to {b.checkOutTime}</Text>}</View>}</View> : /*#__PURE__*/<View style={styles.detailDataRow}>{/*#__PURE__*/<Ionicons name="calendar-outline" size={18} color="#94A3B8" style={styles.detailIcon} />}{/*#__PURE__*/<View style={{
                        flex: 1
                      }}>{/*#__PURE__*/<Text style={styles.detailLabelText}>Reserved Period</Text>}{/*#__PURE__*/<Text style={styles.detailValueText}>{formatDateShort(b.startDate)} to {formatDateShort(b.endDate)}</Text>}</View>}</View>}{/*#__PURE__*/<View style={styles.detailDataRow}>{/*#__PURE__*/<Ionicons name="globe-outline" size={18} color="#94A3B8" style={styles.detailIcon} />}{/*#__PURE__*/<View style={{
                        flex: 1
                      }}>{/*#__PURE__*/<Text style={styles.detailLabelText}>Booking Origin Channel</Text>}{/*#__PURE__*/<Text style={styles.detailValueText}>{b.bookingMode || 'Direct Walk-In'}</Text>}</View>}</View>}{/*#__PURE__*/<View style={styles.commentContainerBox}>{/*#__PURE__*/<View style={styles.commentHeaderRow}>{/*#__PURE__*/<MaterialCommunityIcons name="comment-text-outline" size={14} color="#FBBF24" />}{/*#__PURE__*/<Text style={styles.commentHeaderTitleText}>Special Comments & Requests</Text>}</View>}{/*#__PURE__*/<Text style={[styles.commentBodyText, !b.comments && {
                        color: '#475569',
                        fontStyle: 'italic'
                      }]}>{b.comments || 'No special requirements or notes registered.'}</Text>}</View>}</View>}{/*#__PURE__*/<View style={styles.guestCardFooter}>{/*#__PURE__*/<View style={styles.priceContainer}>{/*#__PURE__*/<Text style={styles.priceSubText}>Advance Amount</Text>}{/*#__PURE__*/<Text style={[styles.priceMainText, {
                        color: '#10B981'
                      }]}>₹{b.amountPaid}</Text>}{b.paymentTo ? /*#__PURE__*/<Text style={{
                        fontSize: 10,
                        color: '#94A3B8',
                        marginTop: 2
                      }}>Paid to: {/*#__PURE__*/<Text style={{
                          color: '#10B981',
                          fontWeight: '700'
                        }}>{b.paymentTo}</Text>}</Text> : null}</View>}{/*#__PURE__*/<View style={styles.guestCardFooterRightActions}>{/*#__PURE__*/<TouchableOpacity onPress={() => handleReservationCheckIn(b)} style={[styles.ledgerDeleteBtn, {
                        backgroundColor: 'rgba(16, 185, 129, 0.15)',
                        borderColor: 'rgba(16, 185, 129, 0.3)',
                        marginRight: 8,
                        flexDirection: 'row',
                        paddingHorizontal: 12,
                        width: 'auto',
                        borderRadius: 8
                      }]}>{/*#__PURE__*/<Ionicons name="key" size={14} color="#34D399" style={{marginRight: 5}} />}{/*#__PURE__*/<Text style={{fontSize: 12, fontWeight: '700', color: '#34D399'}}>Check-In</Text>}</TouchableOpacity>}{/*#__PURE__*/<TouchableOpacity onPress={() => handlePrintReceipt(b)} style={[styles.ledgerDeleteBtn, {
                        backgroundColor: 'rgba(99, 102, 241, 0.1)',
                        borderColor: 'rgba(99, 102, 241, 0.2)',
                        marginRight: 8
                      }]}>{/*#__PURE__*/<Ionicons name="print-outline" size={16} color="#818CF8" />}</TouchableOpacity>}{userRole === 'ADMIN' && /*#__PURE__*/<TouchableOpacity onPress={() => handleBookingDelete(b.id, b.guestName)} style={styles.ledgerDeleteBtn}>{/*#__PURE__*/<Ionicons name="trash-outline" size={16} color="#F43F5E" />}</TouchableOpacity>}{/*#__PURE__*/<View style={[styles.checkInLogFrame, {
                        marginLeft: 12,
                        backgroundColor: 'rgba(251, 191, 36, 0.1)'
                      }]}>{/*#__PURE__*/<Text style={[styles.checkInLogTitle, {
                          color: '#FBBF24'
                        }]}>Pending Assignment</Text>}</View>}</View>}</View>}</View>;
              })}
              
              {/* --- DASHBOARD EXPENSES SECTION --- */}
              {/*#__PURE__*/<Text style={styles.sectionHeaderLabel}>Operational Expenses Ledger</Text>}
              {expenses.length === 0 ? /*#__PURE__*/<View style={[styles.emptyCardContainer, {
                  backgroundColor: '#0B1120',
                  borderColor: '#1E293B',
                  opacity: 0.8
                }]}>{/*#__PURE__*/<Ionicons name="receipt-outline" size={40} color="#334155" />}{/*#__PURE__*/<Text style={[styles.emptyTitle, {
                    fontSize: 14,
                    marginTop: 10
                  }]}>No Expenses Recorded</Text>}{/*#__PURE__*/<Text style={[styles.emptyDesc, {
                    fontSize: 12
                  }]}>No expenses have been registered yet.</Text>}</View> : /*#__PURE__*/<View style={{
                gap: 10,
                marginBottom: 20
              }}>{expenses.map(exp => /*#__PURE__*/<View key={exp.id} style={{
                  flexDirection: 'row',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  paddingVertical: 14,
                  paddingHorizontal: 16,
                  backgroundColor: '#0F172A',
                  borderRadius: 12,
                  borderWidth: 1,
                  borderColor: '#1E293B',
                  marginBottom: 4,
                  position: 'relative'
                }}>{/*#__PURE__*/<View style={{
                  flexDirection: 'row',
                  alignItems: 'center',
                  flex: 1,
                  marginRight: 12
                }}>{/*#__PURE__*/<View style={{
                    width: 40,
                    height: 40,
                    borderRadius: 20,
                    backgroundColor: 'rgba(239, 68, 68, 0.12)',
                    alignItems: 'center',
                    justifyContent: 'center',
                    marginRight: 12
                  }}>{/*#__PURE__*/<Ionicons name="card" size={20} color="#EF4444" />}</View>}{/*#__PURE__*/<View style={{
                    flex: 1
                  }}>{/*#__PURE__*/<Text style={{
                      fontSize: 15,
                      fontWeight: '700',
                      color: '#F1F5F9',
                      marginBottom: 3
                    }}>{exp.expenseName}</Text>}{/*#__PURE__*/<View style={{
                      flexDirection: 'row',
                      alignItems: 'center',
                      flexWrap: 'wrap',
                      gap: 8
                    }}>{/*#__PURE__*/<View style={{
                        flexDirection: 'row',
                        alignItems: 'center'
                      }}>{/*#__PURE__*/<Ionicons name="calendar-outline" size={12} color="#94A3B8" style={{
                          marginRight: 4
                        }} />}{/*#__PURE__*/<Text style={{
                          fontSize: 11,
                          color: '#94A3B8'
                        }}>{formatDateHuman(exp.expenseDate)}</Text>}</View>}{/*#__PURE__*/<View style={{
                        flexDirection: 'row',
                        alignItems: 'center'
                      }}>{/*#__PURE__*/<Ionicons name="time-outline" size={12} color="#64748B" style={{
                          marginRight: 4
                        }} />}{/*#__PURE__*/<Text style={{
                          fontSize: 10,
                          color: '#64748B'
                        }}>{exp.createdLogged}</Text>}</View>}</View>}</View>}</View>}{/*#__PURE__*/<View style={{
                  flexDirection: 'row',
                  alignItems: 'center'
                }}>{/*#__PURE__*/<View style={{
                    alignItems: 'flex-end',
                    marginRight: 10
                  }}>{/*#__PURE__*/<Text style={{
                      fontSize: 15,
                      fontWeight: '800',
                      color: '#EF4444',
                      fontFamily: 'monospace'
                    }}>-₹{Number(exp.amount || 0).toLocaleString('en-IN')}</Text>}{/*#__PURE__*/<View style={{
                      paddingHorizontal: 6,
                      paddingVertical: 2,
                      borderRadius: 4,
                      backgroundColor: 'rgba(239, 68, 68, 0.08)',
                      marginTop: 4
                    }}>{/*#__PURE__*/<Text style={{
                        fontSize: 9,
                        fontWeight: '700',
                        color: '#EF4444'
                      }}>DEBITED</Text>}</View>}</View>}{(userRole === 'ADMIN' || userRole === 'MANAGER') && /*#__PURE__*/<TouchableOpacity onPress={() => handleExpenseDelete(exp.id, exp.expenseName)} style={{
                    width: 32,
                    height: 32,
                    borderRadius: 16,
                    backgroundColor: 'rgba(239, 68, 68, 0.08)',
                    alignItems: 'center',
                    justifyContent: 'center',
                    marginLeft: 2
                  }}>{/*#__PURE__*/<Ionicons name="trash-outline" size={15} color="#EF4444" />}</TouchableOpacity>}</View>}</View>)}</View>}
              </View> : activeTab === 'checkin' ?
            /*#__PURE__*/
            /* ===================================== */
            /* --------- GUEST CHECK-IN FORM ------- */
            /* ===================================== */
            <View style={styles.tabContentContainer}>{/*#__PURE__*/<Text style={styles.sectionHeaderLabel}>Guest Information</Text>}{/*#__PURE__*/<View style={styles.formInputGroupCard}>{/*#__PURE__*/<View style={styles.inputFieldFrame}>{/*#__PURE__*/<Text style={styles.inputLabel}>Main Guest Name {/*#__PURE__*/<Text style={styles.mandatoryStar}>*</Text>}</Text>}{/*#__PURE__*/<View style={styles.inputBoxWrapper}>{/*#__PURE__*/<Ionicons name="person-outline" size={18} color="#64748B" style={styles.inputBoxIcon} />}{/*#__PURE__*/<TextInput style={styles.formTextInput} placeholder="Enter guest's full name" placeholderTextColor="#475569" value={guestName} onChangeText={setGuestName} autoCapitalize="words" />}</View>}</View>}{/*#__PURE__*/<View style={styles.inputFieldFrame}>{/*#__PURE__*/<Text style={styles.inputLabel}>Booking Mode Origin {/*#__PURE__*/<Text style={styles.mandatoryStar}>*</Text>}</Text>}{/*#__PURE__*/<TouchableOpacity onPress={() => setPicklistConfig({
                    title: 'Select Booking Mode',
                    options: bookingModes,
                    current: bookingMode,
                    onSelect: setBookingMode
                  })} style={styles.picklistTriggerButton}>{/*#__PURE__*/<View style={styles.picklistTriggerLeft}>{/*#__PURE__*/<Ionicons name="options-outline" size={18} color="#818CF8" style={{
                        marginRight: 10
                      }} />}{/*#__PURE__*/<Text style={styles.picklistTriggerValueText}>{bookingMode}</Text>}</View>}{/*#__PURE__*/<Ionicons name="chevron-down" size={16} color="#64748B" />}</TouchableOpacity>}</View>}{/*#__PURE__*/<View style={styles.inputFieldFrame}>{/*#__PURE__*/<Text style={styles.inputLabel}>Number of Occupants {/*#__PURE__*/<Text style={styles.mandatoryStar}>*</Text>}</Text>}{/*#__PURE__*/<View style={styles.numGuestsStepperWrapper}>{/*#__PURE__*/<TouchableOpacity onPress={() => setNumGuests(prev => Math.max(1, prev - 1))} style={styles.stepperButton}>{/*#__PURE__*/<Ionicons name="remove" size={18} color="#F8FAFC" />}</TouchableOpacity>}{/*#__PURE__*/<View style={styles.stepperCountDisplay}>{/*#__PURE__*/<Text style={styles.stepperText}>{numGuests}</Text>}{/*#__PURE__*/<Text style={styles.stepperSubText}>Guest{numGuests > 1 ? 's' : ''}</Text>}</View>}{/*#__PURE__*/<TouchableOpacity onPress={() => setNumGuests(prev => Math.min(10, prev + 1))} style={styles.stepperButton}>{/*#__PURE__*/<Ionicons name="add" size={18} color="#F8FAFC" />}</TouchableOpacity>}</View>}</View>}{/*#__PURE__*/<View style={styles.inputFieldFrame}>{/*#__PURE__*/<Text style={styles.inputLabel}>Primary Mobile Number {/*#__PURE__*/<Text style={styles.mandatoryStar}>*</Text>}</Text>}{/*#__PURE__*/<View style={styles.inputBoxWrapper}>{/*#__PURE__*/<Ionicons name="call-outline" size={18} color="#64748B" style={styles.inputBoxIcon} />}{/*#__PURE__*/<TextInput style={styles.formTextInput} placeholder="(555) 000-0000" placeholderTextColor="#475569" keyboardType="phone-pad" value={primaryMobile} maxLength={14} onChangeText={txt => setPrimaryMobile(formatPhoneNumber(txt))} />}</View>}</View>}{/*#__PURE__*/<View style={styles.inputFieldFrame}>{/*#__PURE__*/<Text style={styles.inputLabel}>Secondary Mobile Number {/*#__PURE__*/<Text style={styles.optionalBadge}>(Optional)</Text>}</Text>}{/*#__PURE__*/<View style={styles.inputBoxWrapper}>{/*#__PURE__*/<Ionicons name="call-outline" size={18} color="#64748B" style={styles.inputBoxIcon} />}{/*#__PURE__*/<TextInput style={styles.formTextInput} placeholder="(555) 000-0000" placeholderTextColor="#475569" keyboardType="phone-pad" value={secondaryMobile} maxLength={14} onChangeText={txt => setSecondaryMobile(formatPhoneNumber(txt))} />}</View>}</View>}</View>}{/*#__PURE__*/<Text style={styles.sectionHeaderLabel}>Stay Plan Details</Text>}{/*#__PURE__*/<View style={styles.stayTypeSegmentedBar}>{/*#__PURE__*/<TouchableOpacity onPress={() => setIsPartialDay(false)} style={[styles.stayTypeSegment, !isPartialDay && styles.stayTypeSegmentActive]}>{/*#__PURE__*/<Ionicons name="calendar" size={16} color={!isPartialDay ? '#FFFFFF' : '#94A3B8'} />}{/*#__PURE__*/<Text style={[styles.stayTypeSegmentText, !isPartialDay && styles.stayTypeSegmentTextActive]}>Full Stay</Text>}</TouchableOpacity>}{/*#__PURE__*/<TouchableOpacity onPress={() => setIsPartialDay(true)} style={[styles.stayTypeSegment, isPartialDay && styles.stayTypeSegmentActive]}>{/*#__PURE__*/<Ionicons name="time" size={16} color={isPartialDay ? '#FFFFFF' : '#94A3B8'} />}{/*#__PURE__*/<Text style={[styles.stayTypeSegmentText, isPartialDay && styles.stayTypeSegmentTextActive]}>Partial Day</Text>}</TouchableOpacity>}</View>}{/*#__PURE__*/<View style={styles.formInputGroupCard}>{!isPartialDay ?
                /*#__PURE__*/
                /* FULL STAY SCHEDULER */
                <View>{/*#__PURE__*/<View style={styles.schedulerRowContainer}>{/*#__PURE__*/<TouchableOpacity onPress={() => {
                      setCalendarMonth(new Date(startDate));
                      setCalendarTarget('startDate');
                    }} style={styles.dateSelectorField}>{/*#__PURE__*/<Text style={styles.dateSelectorLabel}>Check-In Date</Text>}{/*#__PURE__*/<View style={styles.dateSelectorContent}>{/*#__PURE__*/<Ionicons name="calendar-outline" size={16} color="#818CF8" />}{/*#__PURE__*/<Text style={styles.dateSelectorValue}>{formatDateShort(startDate)}</Text>}</View>}</TouchableOpacity>}{/*#__PURE__*/<View style={styles.calendarLinkArrow}>{/*#__PURE__*/<Ionicons name="arrow-forward" size={18} color="#475569" />}</View>}{/*#__PURE__*/<TouchableOpacity onPress={() => {
                      setCalendarMonth(new Date(endDate));
                      setCalendarTarget('endDate');
                    }} style={styles.dateSelectorField}>{/*#__PURE__*/<Text style={styles.dateSelectorLabel}>Check-Out Date</Text>}{/*#__PURE__*/<View style={styles.dateSelectorContent}>{/*#__PURE__*/<Ionicons name="calendar-outline" size={16} color="#F43F5E" />}{/*#__PURE__*/<Text style={styles.dateSelectorValue}>{formatDateShort(endDate)}</Text>}</View>}</TouchableOpacity>}</View>}{/*#__PURE__*/<View style={styles.durationSumBar}>{/*#__PURE__*/<Ionicons name="moon" size={14} color="#FBBF24" />}{/*#__PURE__*/<Text style={styles.durationSumText}>Stay Duration: {/*#__PURE__*/<Text style={styles.durationSumHighlight}>{(() => {
                          const s = new Date(startDate);
                          const e = new Date(endDate);
                          const diff = Math.max(1, Math.ceil((e - s) / (1000 * 60 * 60 * 24)));
                          return `${diff} Night${diff > 1 ? 's' : ''}`;
                        })()}</Text>}</Text>}</View>}{/*#__PURE__*/<View style={[styles.schedulerRowContainer, {
                    marginTop: 16
                  }]}>{/*#__PURE__*/<View style={{
                      flex: 1
                    }}>{/*#__PURE__*/<Text style={styles.dateSelectorLabel}>Check-In Time</Text>}{/*#__PURE__*/<View style={styles.inputBoxWrapper}>{/*#__PURE__*/<Ionicons name="time-outline" size={18} color="#64748B" style={styles.inputBoxIcon} />}{/*#__PURE__*/<TextInput style={styles.formTextInput} placeholder="14:00" placeholderTextColor="#475569" keyboardType="number-pad" value={checkInTime} maxLength={5} onChangeText={txt => setCheckInTime(formatTimeInput(txt))} />}</View>}</View>}{/*#__PURE__*/<View style={[styles.calendarLinkArrow, {
                      marginTop: 18
                    }]}>{/*#__PURE__*/<Ionicons name="swap-horizontal" size={18} color="#475569" />}</View>}{/*#__PURE__*/<View style={{
                      flex: 1
                    }}>{/*#__PURE__*/<Text style={styles.dateSelectorLabel}>Check-Out Time</Text>}{/*#__PURE__*/<View style={styles.inputBoxWrapper}>{/*#__PURE__*/<Ionicons name="time-outline" size={18} color="#64748B" style={styles.inputBoxIcon} />}{/*#__PURE__*/<TextInput style={styles.formTextInput} placeholder="11:00" placeholderTextColor="#475569" keyboardType="number-pad" value={checkOutTime} maxLength={5} onChangeText={txt => setCheckOutTime(formatTimeInput(txt))} />}</View>}</View>}</View>}</View> :
                /*#__PURE__*/
                /* PARTIAL STAY SCHEDULER */
                <View>{/*#__PURE__*/<TouchableOpacity onPress={() => {
                    setCalendarMonth(new Date(partialDate));
                    setCalendarTarget('partialDate');
                  }} style={[styles.dateSelectorField, {
                    width: '100%',
                    marginBottom: 16
                  }]}>{/*#__PURE__*/<Text style={styles.dateSelectorLabel}>Target Stay Date</Text>}{/*#__PURE__*/<View style={styles.dateSelectorContent}>{/*#__PURE__*/<Ionicons name="calendar-outline" size={18} color="#F59E0B" />}{/*#__PURE__*/<Text style={styles.dateSelectorValue}>{formatDateHuman(partialDate)}</Text>}</View>}</TouchableOpacity>}{/*#__PURE__*/<View style={styles.schedulerRowContainer}>{/*#__PURE__*/<View style={{
                      flex: 1
                    }}>{/*#__PURE__*/<Text style={styles.dateSelectorLabel}>Check-In Time (24h)</Text>}{/*#__PURE__*/<View style={styles.inputBoxWrapper}>{/*#__PURE__*/<Ionicons name="time-outline" size={18} color="#64748B" style={styles.inputBoxIcon} />}{/*#__PURE__*/<TextInput style={styles.formTextInput} placeholder="09:00" placeholderTextColor="#475569" keyboardType="number-pad" value={checkInTime} maxLength={5} onChangeText={txt => setCheckInTime(formatTimeInput(txt))} />}</View>}</View>}{/*#__PURE__*/<View style={[styles.calendarLinkArrow, {
                      marginTop: 18
                    }]}>{/*#__PURE__*/<Ionicons name="swap-horizontal" size={18} color="#475569" />}</View>}{/*#__PURE__*/<View style={{
                      flex: 1
                    }}>{/*#__PURE__*/<Text style={styles.dateSelectorLabel}>Check-Out Time (24h)</Text>}{/*#__PURE__*/<View style={styles.inputBoxWrapper}>{/*#__PURE__*/<Ionicons name="time-outline" size={18} color="#64748B" style={styles.inputBoxIcon} />}{/*#__PURE__*/<TextInput style={styles.formTextInput} placeholder="17:00" placeholderTextColor="#475569" keyboardType="number-pad" value={checkOutTime} maxLength={5} onChangeText={txt => setCheckOutTime(formatTimeInput(txt))} />}</View>}</View>}</View>}{/*#__PURE__*/<Text style={styles.presetHeadingLabel}>Quick Time Blocks</Text>}{/*#__PURE__*/<View style={styles.presetBlocksContainer}>{[{
                      label: 'Morning (9a - 1p)',
                      s: '09:00',
                      e: '13:00'
                    }, {
                      label: 'Afternoon (1p - 5p)',
                      s: '13:00',
                      e: '17:00'
                    }, {
                      label: 'Business (9a - 5p)',
                      s: '09:00',
                      e: '17:00'
                    }, {
                      label: 'Night Shift (8p - 4a)',
                      s: '20:00',
                      e: '04:00'
                    }].map((p, idx) => /*#__PURE__*/<TouchableOpacity onPress={() => {
                      setCheckInTime(p.s);
                      setCheckOutTime(p.e);
                    }} style={[styles.presetBadge, checkInTime === p.s && checkOutTime === p.e && styles.presetBadgeActive]} key={idx}>{/*#__PURE__*/<Text style={[styles.presetBadgeText, checkInTime === p.s && checkOutTime === p.e && styles.presetBadgeTextActive]}>{p.label}</Text>}</TouchableOpacity>)}</View>}</View>}</View>}{/*#__PURE__*/<Text style={styles.sectionHeaderLabel}>Room Allocation Picker</Text>}{/*#__PURE__*/<View style={styles.formInputGroupCard}>{/*#__PURE__*/<View style={styles.inputFieldFrame}>{/*#__PURE__*/<Text style={styles.inputLabel}>Select Room Type {/*#__PURE__*/<Text style={styles.mandatoryStar}>*</Text>}</Text>}{/*#__PURE__*/<TouchableOpacity onPress={() => setPicklistConfig({
                    title: 'Select Room Type Category',
                    options: roomTypesList.map(t => t.name),
                    current: roomType,
                    onSelect: selectedName => {
                      setRoomType(selectedName);
                      const selectedObj = roomTypesList.find(t => t.name === selectedName);
                      if (selectedObj) {
                        setSelectedRoomTypeId(selectedObj.id);
                        setSelectedRoomNumber('');
                        setSelectedRoomName('');
                      }
                    }
                  })} style={styles.picklistTriggerButton}>{/*#__PURE__*/<View style={styles.picklistTriggerLeft}>{/*#__PURE__*/<MaterialCommunityIcons name="home-city-outline" size={18} color="#10B981" style={{
                        marginRight: 10
                      }} />}{/*#__PURE__*/<Text style={styles.picklistTriggerValueText}>{roomType}</Text>}</View>}{/*#__PURE__*/<Ionicons name="chevron-down" size={16} color="#64748B" />}</TouchableOpacity>}</View>}{/*#__PURE__*/<View style={styles.inputFieldFrame}>{/*#__PURE__*/<Text style={styles.inputLabel}>Select Room Number {/*#__PURE__*/<Text style={styles.mandatoryStar}>*</Text>}</Text>}{/*#__PURE__*/<TouchableOpacity onPress={() => {
                    const filteredRooms = getRoomsFilteredByType();
                    if (filteredRooms.length === 0) {
                      Alert.alert('No Rooms Found', `No room numbers exist in the database for the "${roomType}" category.`);
                      return;
                    }
                    const availableOptions = filteredRooms.map(r => {
                      const isOccupied = isRoomOccupiedOnDates(String(r.roomNo), isPartialDay, startDate, endDate, partialDate, checkInTime, checkOutTime, bookings);
                      return isOccupied ? `${r.roomNo} (Occupied 🚫)` : String(r.roomNo);
                    });
                    setPicklistConfig({
                      title: `Select ${roomType} Room Number`,
                      options: availableOptions,
                      current: selectedRoomNumber,
                      onSelect: selectedVal => {
                        if (selectedVal.includes('Occupied')) {
                          Alert.alert('Room Occupied', 'The selected room is occupied during these dates.');
                          return;
                        }
                        setSelectedRoomNumber(selectedVal);
                        const matchedRoom = filteredRooms.find(r => String(r.roomNo) === selectedVal);
                        if (matchedRoom) {
                          setSelectedRoomName(matchedRoom.roomName);
                        }
                      }
                    });
                  }} style={[styles.picklistTriggerButton, !selectedRoomNumber && {
                    borderColor: '#E11D48'
                  }]}>{/*#__PURE__*/<View style={styles.picklistTriggerLeft}>{/*#__PURE__*/<Ionicons name="key-outline" size={18} color="#818CF8" style={{
                        marginRight: 10
                      }} />}{/*#__PURE__*/<Text style={[styles.picklistTriggerValueText, !selectedRoomNumber && {
                        color: '#64748B'
                      }]}>{selectedRoomNumber ? `Room ${selectedRoomNumber}` : 'Select Room Number...'}</Text>}</View>}{/*#__PURE__*/<Ionicons name="chevron-down" size={16} color="#64748B" />}</TouchableOpacity>}</View>}{selectedRoomName ? /*#__PURE__*/<View style={styles.autoRoomNameCard}>{/*#__PURE__*/<Ionicons name="sparkles" size={16} color="#10B981" style={{
                    marginRight: 8
                  }} />}{/*#__PURE__*/<Text style={styles.autoRoomNameText}>Room Name: {/*#__PURE__*/<Text style={styles.autoRoomNameBold}>{selectedRoomName}</Text>}</Text>}</View> : null}</View>}{/*#__PURE__*/<Text style={styles.sectionHeaderLabel}>Special Requests & Remarks</Text>}{/*#__PURE__*/<View style={styles.formInputGroupCard}>{/*#__PURE__*/<View style={styles.inputFieldFrame}>{/*#__PURE__*/<Text style={styles.inputLabel}>Comment Log {/*#__PURE__*/<Text style={styles.optionalBadge}>(String Notes)</Text>}</Text>}{/*#__PURE__*/<View style={[styles.inputBoxWrapper, {
                    height: 90,
                    paddingVertical: 10
                  }]}>{/*#__PURE__*/<MaterialCommunityIcons name="comment-text-outline" size={18} color="#64748B" style={[styles.inputBoxIcon, {
                      alignSelf: 'flex-start',
                      marginTop: 2
                    }]} />}{/*#__PURE__*/<TextInput style={[styles.formTextInput, {
                      textAlignVertical: 'top',
                      height: '100%'
                    }]} placeholder="Enter billing exceptions, housekeeping notes, guest requests, or checkout notes here..." placeholderTextColor="#475569" multiline={true} numberOfLines={4} value={comments} onChangeText={setComments} />}</View>}</View>}</View>}{/*#__PURE__*/<Text style={styles.sectionHeaderLabel}>Financial Ledger (Indian Rupees)</Text>}{/*#__PURE__*/<View style={styles.formInputGroupCard}>{/*#__PURE__*/<View style={styles.inputFieldFrame}>{/*#__PURE__*/<Text style={styles.inputLabel}>Manually Entered Collected Amount (₹) {/*#__PURE__*/<Text style={styles.mandatoryStar}>*</Text>}</Text>}{/*#__PURE__*/<View style={styles.inputBoxWrapper}>{/*#__PURE__*/<Text style={styles.currencySymbolPreText}>₹</Text>}{/*#__PURE__*/<TextInput style={[styles.formTextInput, {
                      paddingLeft: 6,
                      fontWeight: '700',
                      fontSize: 16,
                      color: '#FBBF24'
                    }]} placeholder="Enter amount manually (e.g. 5000)" placeholderTextColor="#475569" keyboardType="numeric" value={amountPaid} onChangeText={setAmountPaid} />}</View>}{selectedRoomNumber ? /*#__PURE__*/<View style={styles.billingReferenceContainer}>{/*#__PURE__*/<Ionicons name="information-circle-outline" size={12} color="#94A3B8" />}{/*#__PURE__*/<Text style={styles.billingExplainerText}>Standard rate reference: {/*#__PURE__*/<Text style={{
                        color: '#10B981',
                        fontWeight: '700'
                      }}>₹{getStandardPriceReference()}</Text>} ({isPartialDay ? '50% flat day rate' : 'calculated duration nights'}).</Text>}</View> : null}</View>}{reservationAdvance > 0 && /*#__PURE__*/<View style={{
                  marginTop: 16,
                  backgroundColor: '#0B1120',
                  borderRadius: 12,
                  borderWidth: 1,
                  borderColor: '#1E293B',
                  padding: 16
                }}>{/*#__PURE__*/<View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 12 }}>{/*#__PURE__*/<Ionicons name="receipt-outline" size={18} color="#818CF8" style={{marginRight: 8}} />}{/*#__PURE__*/<Text style={{fontSize: 14, fontWeight: '800', color: '#F1F5F9', letterSpacing: 0.5}}>Balance Calculation</Text>}</View>}{/*#__PURE__*/<View style={{
                    flexDirection: 'row',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    paddingVertical: 8,
                    borderBottomWidth: 1,
                    borderBottomColor: '#1E293B'
                  }}>{/*#__PURE__*/<Text style={{fontSize: 13, color: '#94A3B8', fontWeight: '600'}}>Standard Room Rate</Text>}{/*#__PURE__*/<Text style={{fontSize: 14, fontWeight: '700', color: '#F1F5F9', fontFamily: 'monospace'}}>₹{selectedRoomNumber ? getStandardPriceReference().toLocaleString('en-IN') : '—'}</Text>}</View>}{/*#__PURE__*/<View style={{
                    flexDirection: 'row',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    paddingVertical: 8,
                    borderBottomWidth: 1,
                    borderBottomColor: '#1E293B'
                  }}>{/*#__PURE__*/<View style={{flexDirection: 'row', alignItems: 'center'}}>{/*#__PURE__*/<Ionicons name="checkmark-circle" size={14} color="#10B981" style={{marginRight: 5}} />}{/*#__PURE__*/<Text style={{fontSize: 13, color: '#10B981', fontWeight: '600'}}>Advance Already Paid</Text>}</View>}{/*#__PURE__*/<Text style={{fontSize: 14, fontWeight: '700', color: '#10B981', fontFamily: 'monospace'}}>- ₹{reservationAdvance.toLocaleString('en-IN')}</Text>}</View>}{/*#__PURE__*/<View style={{
                    flexDirection: 'row',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    paddingVertical: 10,
                    marginTop: 4,
                    backgroundColor: 'rgba(251, 191, 36, 0.08)',
                    borderRadius: 8,
                    paddingHorizontal: 10
                  }}>{/*#__PURE__*/<View style={{flexDirection: 'row', alignItems: 'center'}}>{/*#__PURE__*/<Ionicons name="wallet" size={16} color="#FBBF24" style={{marginRight: 6}} />}{/*#__PURE__*/<Text style={{fontSize: 14, fontWeight: '800', color: '#FBBF24'}}>Amount to Collect</Text>}</View>}{/*#__PURE__*/<Text style={{fontSize: 18, fontWeight: '900', color: '#FBBF24', fontFamily: 'monospace'}}>₹{selectedRoomNumber ? Math.max(0, getStandardPriceReference() - reservationAdvance).toLocaleString('en-IN') : '—'}</Text>}</View>}</View>}</View>}{/*#__PURE__*/<View style={styles.submitSectionGroup}>{/*#__PURE__*/<TouchableOpacity onPress={handleCheckInSubmit} style={styles.completeCheckInButton}>{/*#__PURE__*/<Ionicons name="key" size={20} color="#FFFFFF" style={{
                    marginRight: 8
                  }} />}{/*#__PURE__*/<Text style={styles.completeCheckInButtonText}>Complete Guest Check-In</Text>}</TouchableOpacity>}{/*#__PURE__*/<TouchableOpacity onPress={resetForm} style={styles.resetFormBtn}>{/*#__PURE__*/<Text style={styles.resetFormBtnText}>Reset Draft Fields</Text>}</TouchableOpacity>}</View>}</View> : activeTab === 'bookings' ?
            /*#__PURE__*/
            /* ===================================== */
            /* --------- FUTURE BOOKINGS FORM ------- */
            /* ===================================== */
            <View style={styles.tabContentContainer}>{/*#__PURE__*/<Text style={styles.sectionHeaderLabel}>Guest Information</Text>}{/*#__PURE__*/<View style={styles.formInputGroupCard}>{/*#__PURE__*/<View style={styles.inputFieldFrame}>{/*#__PURE__*/<Text style={styles.inputLabel}>Main Guest Name {/*#__PURE__*/<Text style={styles.mandatoryStar}>*</Text>}</Text>}{/*#__PURE__*/<View style={styles.inputBoxWrapper}>{/*#__PURE__*/<Ionicons name="person-outline" size={18} color="#64748B" style={styles.inputBoxIcon} />}{/*#__PURE__*/<TextInput style={styles.formTextInput} placeholder="Enter guest's full name" placeholderTextColor="#475569" value={guestName} onChangeText={setGuestName} autoCapitalize="words" />}</View>}</View>}{/*#__PURE__*/<View style={styles.inputFieldFrame}>{/*#__PURE__*/<Text style={styles.inputLabel}>Booking Mode Origin {/*#__PURE__*/<Text style={styles.mandatoryStar}>*</Text>}</Text>}{/*#__PURE__*/<TouchableOpacity onPress={() => setPicklistConfig({
                    options: bookingModes,
                    current: bookingMode,
                    onSelect: setBookingMode
                  })} style={styles.picklistTriggerButton}>{/*#__PURE__*/<View style={styles.picklistTriggerLeft}>{/*#__PURE__*/<Ionicons name="options-outline" size={18} color="#818CF8" style={{
                        marginRight: 10
                      }} />}{/*#__PURE__*/<Text style={styles.picklistTriggerValueText}>{bookingMode}</Text>}</View>}{/*#__PURE__*/<Ionicons name="chevron-down" size={16} color="#64748B" />}</TouchableOpacity>}</View>}{/*#__PURE__*/<View style={styles.inputFieldFrame}>{/*#__PURE__*/<Text style={styles.inputLabel}>Number of Occupants {/*#__PURE__*/<Text style={styles.mandatoryStar}>*</Text>}</Text>}{/*#__PURE__*/<View style={styles.numGuestsStepperWrapper}>{/*#__PURE__*/<TouchableOpacity onPress={() => setNumGuests(prev => Math.max(1, prev - 1))} style={styles.stepperButton}>{/*#__PURE__*/<Ionicons name="remove" size={18} color="#F8FAFC" />}</TouchableOpacity>}{/*#__PURE__*/<View style={styles.stepperCountDisplay}>{/*#__PURE__*/<Text style={styles.stepperText}>{numGuests}</Text>}{/*#__PURE__*/<Text style={styles.stepperSubText}>Guest{numGuests > 1 ? 's' : ''}</Text>}</View>}{/*#__PURE__*/<TouchableOpacity onPress={() => setNumGuests(prev => Math.min(10, prev + 1))} style={styles.stepperButton}>{/*#__PURE__*/<Ionicons name="add" size={18} color="#F8FAFC" />}</TouchableOpacity>}</View>}</View>}{/*#__PURE__*/<View style={styles.inputFieldFrame}>{/*#__PURE__*/<Text style={styles.inputLabel}>Primary Mobile Number {/*#__PURE__*/<Text style={styles.mandatoryStar}>*</Text>}</Text>}{/*#__PURE__*/<View style={styles.inputBoxWrapper}>{/*#__PURE__*/<Ionicons name="call-outline" size={18} color="#64748B" style={styles.inputBoxIcon} />}{/*#__PURE__*/<TextInput style={styles.formTextInput} placeholder="(555) 000-0000" placeholderTextColor="#475569" keyboardType="phone-pad" value={primaryMobile} maxLength={14} onChangeText={txt => setPrimaryMobile(formatPhoneNumber(txt))} />}</View>}</View>}{/*#__PURE__*/<View style={styles.inputFieldFrame}>{/*#__PURE__*/<Text style={styles.inputLabel}>Secondary Mobile Number {/*#__PURE__*/<Text style={styles.optionalBadge}>(Optional)</Text>}</Text>}{/*#__PURE__*/<View style={styles.inputBoxWrapper}>{/*#__PURE__*/<Ionicons name="call-outline" size={18} color="#64748B" style={styles.inputBoxIcon} />}{/*#__PURE__*/<TextInput style={styles.formTextInput} placeholder="(555) 000-0000" placeholderTextColor="#475569" keyboardType="phone-pad" value={secondaryMobile} maxLength={14} onChangeText={txt => setSecondaryMobile(formatPhoneNumber(txt))} />}</View>}</View>}</View>}{/*#__PURE__*/<Text style={styles.sectionHeaderLabel}>Stay Plan Details</Text>}{/*#__PURE__*/<View style={styles.stayTypeSegmentedBar}>{/*#__PURE__*/<TouchableOpacity onPress={() => setIsPartialDay(false)} style={[styles.stayTypeSegment, !isPartialDay && styles.stayTypeSegmentActive]}>{/*#__PURE__*/<Ionicons name="calendar" size={16} color={!isPartialDay ? '#FFFFFF' : '#94A3B8'} />}{/*#__PURE__*/<Text style={[styles.stayTypeSegmentText, !isPartialDay && styles.stayTypeSegmentTextActive]}>Full Stay</Text>}</TouchableOpacity>}{/*#__PURE__*/<TouchableOpacity onPress={() => setIsPartialDay(true)} style={[styles.stayTypeSegment, isPartialDay && styles.stayTypeSegmentActive]}>{/*#__PURE__*/<Ionicons name="time" size={16} color={isPartialDay ? '#FFFFFF' : '#94A3B8'} />}{/*#__PURE__*/<Text style={[styles.stayTypeSegmentText, isPartialDay && styles.stayTypeSegmentTextActive]}>Partial Day</Text>}</TouchableOpacity>}</View>}{/*#__PURE__*/<View style={styles.formInputGroupCard}>{!isPartialDay ?
                /*#__PURE__*/
                /* FULL STAY SCHEDULER */
                <View>{/*#__PURE__*/<View style={styles.schedulerRowContainer}>{/*#__PURE__*/<TouchableOpacity onPress={() => {
                      setCalendarMonth(new Date(startDate));
                      setCalendarTarget('startDate');
                    }} style={styles.dateSelectorField}>{/*#__PURE__*/<Text style={styles.dateSelectorLabel}>Check-In Date</Text>}{/*#__PURE__*/<View style={styles.dateSelectorContent}>{/*#__PURE__*/<Ionicons name="calendar-outline" size={16} color="#818CF8" />}{/*#__PURE__*/<Text style={styles.dateSelectorValue}>{formatDateShort(startDate)}</Text>}</View>}</TouchableOpacity>}{/*#__PURE__*/<View style={styles.calendarLinkArrow}>{/*#__PURE__*/<Ionicons name="arrow-forward" size={18} color="#475569" />}</View>}{/*#__PURE__*/<TouchableOpacity onPress={() => {
                      setCalendarMonth(new Date(endDate));
                      setCalendarTarget('endDate');
                    }} style={styles.dateSelectorField}>{/*#__PURE__*/<Text style={styles.dateSelectorLabel}>Check-Out Date</Text>}{/*#__PURE__*/<View style={styles.dateSelectorContent}>{/*#__PURE__*/<Ionicons name="calendar-outline" size={16} color="#F43F5E" />}{/*#__PURE__*/<Text style={styles.dateSelectorValue}>{formatDateShort(endDate)}</Text>}</View>}</TouchableOpacity>}</View>}{/*#__PURE__*/<View style={styles.durationSumBar}>{/*#__PURE__*/<Ionicons name="moon" size={14} color="#FBBF24" />}{/*#__PURE__*/<Text style={styles.durationSumText}>Stay Duration: {/*#__PURE__*/<Text style={styles.durationSumHighlight}>{(() => {
                          const s = new Date(startDate);
                          const e = new Date(endDate);
                          const diff = Math.max(1, Math.ceil((e - s) / (1000 * 60 * 60 * 24)));
                          return `${diff} Night${diff > 1 ? 's' : ''}`;
                        })()}</Text>}</Text>}</View>}{/*#__PURE__*/<View style={[styles.schedulerRowContainer, {
                    marginTop: 16
                  }]}>{/*#__PURE__*/<View style={{
                      flex: 1
                    }}>{/*#__PURE__*/<Text style={styles.dateSelectorLabel}>Check-In Time</Text>}{/*#__PURE__*/<View style={styles.inputBoxWrapper}>{/*#__PURE__*/<Ionicons name="time-outline" size={18} color="#64748B" style={styles.inputBoxIcon} />}{/*#__PURE__*/<TextInput style={styles.formTextInput} placeholder="14:00" placeholderTextColor="#475569" keyboardType="number-pad" value={checkInTime} maxLength={5} onChangeText={txt => setCheckInTime(formatTimeInput(txt))} />}</View>}</View>}{/*#__PURE__*/<View style={[styles.calendarLinkArrow, {
                      marginTop: 18
                    }]}>{/*#__PURE__*/<Ionicons name="swap-horizontal" size={18} color="#475569" />}</View>}{/*#__PURE__*/<View style={{
                      flex: 1
                    }}>{/*#__PURE__*/<Text style={styles.dateSelectorLabel}>Check-Out Time</Text>}{/*#__PURE__*/<View style={styles.inputBoxWrapper}>{/*#__PURE__*/<Ionicons name="time-outline" size={18} color="#64748B" style={styles.inputBoxIcon} />}{/*#__PURE__*/<TextInput style={styles.formTextInput} placeholder="11:00" placeholderTextColor="#475569" keyboardType="number-pad" value={checkOutTime} maxLength={5} onChangeText={txt => setCheckOutTime(formatTimeInput(txt))} />}</View>}</View>}</View>}</View> :
                /*#__PURE__*/
                /* PARTIAL STAY SCHEDULER */
                <View>{/*#__PURE__*/<TouchableOpacity onPress={() => {
                    setCalendarMonth(new Date(partialDate));
                    setCalendarTarget('partialDate');
                  }} style={[styles.dateSelectorField, {
                    width: '100%',
                    marginBottom: 16
                  }]}>{/*#__PURE__*/<Text style={styles.dateSelectorLabel}>Target Stay Date</Text>}{/*#__PURE__*/<View style={styles.dateSelectorContent}>{/*#__PURE__*/<Ionicons name="calendar-outline" size={18} color="#F59E0B" />}{/*#__PURE__*/<Text style={styles.dateSelectorValue}>{formatDateHuman(partialDate)}</Text>}</View>}</TouchableOpacity>}{/*#__PURE__*/<View style={styles.schedulerRowContainer}>{/*#__PURE__*/<View style={{
                      flex: 1
                    }}>{/*#__PURE__*/<Text style={styles.dateSelectorLabel}>Check-In Time (24h)</Text>}{/*#__PURE__*/<View style={styles.inputBoxWrapper}>{/*#__PURE__*/<Ionicons name="time-outline" size={18} color="#64748B" style={styles.inputBoxIcon} />}{/*#__PURE__*/<TextInput style={styles.formTextInput} placeholder="09:00" placeholderTextColor="#475569" keyboardType="number-pad" value={checkInTime} maxLength={5} onChangeText={txt => setCheckInTime(formatTimeInput(txt))} />}</View>}</View>}{/*#__PURE__*/<View style={[styles.calendarLinkArrow, {
                      marginTop: 18
                    }]}>{/*#__PURE__*/<Ionicons name="swap-horizontal" size={18} color="#475569" />}</View>}{/*#__PURE__*/<View style={{
                      flex: 1
                    }}>{/*#__PURE__*/<Text style={styles.dateSelectorLabel}>Check-Out Time (24h)</Text>}{/*#__PURE__*/<View style={styles.inputBoxWrapper}>{/*#__PURE__*/<Ionicons name="time-outline" size={18} color="#64748B" style={styles.inputBoxIcon} />}{/*#__PURE__*/<TextInput style={styles.formTextInput} placeholder="17:00" placeholderTextColor="#475569" keyboardType="number-pad" value={checkOutTime} maxLength={5} onChangeText={txt => setCheckOutTime(formatTimeInput(txt))} />}</View>}</View>}</View>}{/*#__PURE__*/<Text style={styles.presetHeadingLabel}>Quick Time Blocks</Text>}{/*#__PURE__*/<View style={styles.presetBlocksContainer}>{[{
                      label: 'Morning (9a - 1p)',
                      s: '09:00',
                      e: '13:00'
                    }, {
                      label: 'Afternoon (1p - 5p)',
                      s: '13:00',
                      e: '17:00'
                    }, {
                      label: 'Business (9a - 5p)',
                      s: '09:00',
                      e: '17:00'
                    }, {
                      label: 'Night Shift (8p - 4a)',
                      s: '20:00',
                      e: '04:00'
                    }].map((p, idx) => /*#__PURE__*/<TouchableOpacity onPress={() => {
                      setCheckInTime(p.s);
                      setCheckOutTime(p.e);
                    }} style={[styles.presetBadge, checkInTime === p.s && checkOutTime === p.e && styles.presetBadgeActive]} key={idx}>{/*#__PURE__*/<Text style={[styles.presetBadgeText, checkInTime === p.s && checkOutTime === p.e && styles.presetBadgeTextActive]}>{p.label}</Text>}</TouchableOpacity>)}</View>}</View>}</View>}{/*#__PURE__*/<Text style={styles.sectionHeaderLabel}>Room Category Picker</Text>}{/*#__PURE__*/<View style={styles.formInputGroupCard}>{/*#__PURE__*/<View style={styles.inputFieldFrame}>{/*#__PURE__*/<Text style={styles.inputLabel}>Select Room Type {/*#__PURE__*/<Text style={styles.mandatoryStar}>*</Text>}</Text>}{/*#__PURE__*/<TouchableOpacity onPress={() => setPicklistConfig({
                    title: 'Select Room Type Category',
                    options: roomTypesList.map(t => t.name),
                    current: roomType,
                    onSelect: selectedName => {
                      setRoomType(selectedName);
                      const selectedObj = roomTypesList.find(t => t.name === selectedName);
                      if (selectedObj) {
                        setSelectedRoomTypeId(selectedObj.id);
                      }
                    }
                  })} style={styles.picklistTriggerButton}>{/*#__PURE__*/<View style={styles.picklistTriggerLeft}>{/*#__PURE__*/<MaterialCommunityIcons name="home-city-outline" size={18} color="#10B981" style={{
                        marginRight: 10
                      }} />}{/*#__PURE__*/<Text style={styles.picklistTriggerValueText}>{roomType}</Text>}</View>}{/*#__PURE__*/<Ionicons name="chevron-down" size={16} color="#64748B" />}</TouchableOpacity>}</View>}</View>}{/*#__PURE__*/<Text style={styles.sectionHeaderLabel}>Special Requests & Remarks</Text>}{/*#__PURE__*/<View style={styles.formInputGroupCard}>{/*#__PURE__*/<View style={styles.inputFieldFrame}>{/*#__PURE__*/<Text style={styles.inputLabel}>Comment Log {/*#__PURE__*/<Text style={styles.optionalBadge}>(String Notes)</Text>}</Text>}{/*#__PURE__*/<View style={[styles.inputBoxWrapper, {
                    height: 90,
                    paddingVertical: 10
                  }]}>{/*#__PURE__*/<MaterialCommunityIcons name="comment-text-outline" size={18} color="#64748B" style={[styles.inputBoxIcon, {
                      alignSelf: 'flex-start',
                      marginTop: 2
                    }]} />}{/*#__PURE__*/<TextInput style={[styles.formTextInput, {
                      textAlignVertical: 'top',
                      height: '100%'
                    }]} placeholder="Enter booking notes, guest requests, or checkout notes here..." placeholderTextColor="#475569" multiline={true} numberOfLines={4} value={comments} onChangeText={setComments} />}</View>}</View>}</View>}{/*#__PURE__*/<Text style={styles.sectionHeaderLabel}>Financial Ledger (Indian Rupees)</Text>}{/*#__PURE__*/<View style={styles.formInputGroupCard}>{/*#__PURE__*/<View style={styles.inputFieldFrame}>{/*#__PURE__*/<Text style={styles.inputLabel}>Advance Received {/*#__PURE__*/<Text style={styles.mandatoryStar}>*</Text>}</Text>}{/*#__PURE__*/<View style={styles.stayTypeSegmentedBar}>{/*#__PURE__*/<TouchableOpacity onPress={() => setAdvanceStatus('GIVEN')} style={[styles.stayTypeSegment, advanceStatus === 'GIVEN' && {
                      backgroundColor: '#10B981'
                    }]}>{/*#__PURE__*/<Ionicons name="checkmark-circle" size={16} color={advanceStatus === 'GIVEN' ? '#FFFFFF' : '#94A3B8'} />}{/*#__PURE__*/<Text style={[styles.stayTypeSegmentText, advanceStatus === 'GIVEN' && styles.stayTypeSegmentTextActive]}>GIVEN</Text>}</TouchableOpacity>}{/*#__PURE__*/<TouchableOpacity onPress={() => {
                      setAdvanceStatus('NOT GIVEN');
                      setAmountPaid('0');
                    }} style={[styles.stayTypeSegment, advanceStatus === 'NOT GIVEN' && {
                      backgroundColor: '#EF4444'
                    }]}>{/*#__PURE__*/<Ionicons name="close-circle" size={16} color={advanceStatus === 'NOT GIVEN' ? '#FFFFFF' : '#94A3B8'} />}{/*#__PURE__*/<Text style={[styles.stayTypeSegmentText, advanceStatus === 'NOT GIVEN' && styles.stayTypeSegmentTextActive]}>NOT GIVEN</Text>}</TouchableOpacity>}</View>}</View>}{advanceStatus === 'GIVEN' && <React.Fragment>{/*#__PURE__*/<View style={styles.inputFieldFrame}>{/*#__PURE__*/<Text style={styles.inputLabel}>Collected Advance Amount (₹) {/*#__PURE__*/<Text style={styles.mandatoryStar}>*</Text>}</Text>}{/*#__PURE__*/<View style={styles.inputBoxWrapper}>{/*#__PURE__*/<Text style={styles.currencySymbolPreText}>₹</Text>}{/*#__PURE__*/<TextInput style={[styles.formTextInput, {
                        paddingLeft: 6,
                        fontWeight: '700',
                        fontSize: 16,
                        color: '#FBBF24'
                      }]} placeholder="Enter advance amount (e.g. 1000)" placeholderTextColor="#475569" keyboardType="numeric" value={amountPaid} onChangeText={setAmountPaid} />}</View>}</View>}{/*#__PURE__*/<View style={styles.inputFieldFrame}>{/*#__PURE__*/<Text style={styles.inputLabel}>Payment to {/*#__PURE__*/<Text style={styles.mandatoryStar}>*</Text>}</Text>}{/*#__PURE__*/<TouchableOpacity onPress={() => setPicklistConfig({
                      title: 'Select Payment Account',
                      options: accountsList,
                      current: paymentTo,
                      onSelect: setPaymentTo
                    })} style={styles.picklistTriggerButton}>{/*#__PURE__*/<View style={styles.picklistTriggerLeft}>{/*#__PURE__*/<Ionicons name="wallet-outline" size={18} color="#10B981" style={{
                          marginRight: 10
                        }} />}{/*#__PURE__*/<Text style={styles.picklistTriggerValueText}>{paymentTo}</Text>}</View>}{/*#__PURE__*/<Ionicons name="chevron-down" size={16} color="#64748B" />}</TouchableOpacity>}</View>}</React.Fragment>}</View>}{/*#__PURE__*/<View style={styles.submitSectionGroup}>{/*#__PURE__*/<TouchableOpacity onPress={() => {
                  // Custom validation for Bookings
                  if (!guestName.trim()) {
                    Alert.alert('Missing Field', 'Please enter guest name.');
                    return;
                  }
                  if (!primaryMobile.trim()) {
                    Alert.alert('Missing Field', 'Please enter primary mobile.');
                    return;
                  }
                  if (advanceStatus === 'GIVEN') {
                    if (!amountPaid || parseFloat(amountPaid) <= 0) {
                      Alert.alert('Missing Field', 'Please enter the advance amount.');
                      return;
                    }
                    if (!paymentTo) {
                      Alert.alert('Missing Field', 'Please select a payment account.');
                      return;
                    }
                  }

                  // Trigger refactored submit
                  handleCheckInSubmit(true);
                }} style={styles.completeCheckInButton}>{/*#__PURE__*/<Ionicons name="calendar-check" size={20} color="#FFFFFF" style={{
                    marginRight: 8
                  }} />}{/*#__PURE__*/<Text style={styles.completeCheckInButtonText}>Confirm Future Booking</Text>}</TouchableOpacity>}{/*#__PURE__*/<TouchableOpacity onPress={resetForm} style={styles.resetFormBtn}>{/*#__PURE__*/<Text style={styles.resetFormBtnText}>Reset Draft Fields</Text>}</TouchableOpacity>}</View>}</View> : renderExpensesTab()}</ScrollView>}</View>}</View>}{renderCalendarModal()}{renderPicklistModal()}{renderAdminPasswordModal()}{renderDeleteConfirmModal()}</SafeAreaView>;
  }

  // --- APP STYLING (PREMIUM CORE DESIGN SYSTEM) ---
  const styles = StyleSheet.create({
    safeContainer: {
      flex: 1,
      backgroundColor: '#0F172A'
    },
    // App Shell — horizontal flex container
    appShellRow: {
      flex: 1,
      flexDirection: 'row'
    },
    // ====== LEFT SIDEBAR ======
    sidebar: {
      width: 220,
      backgroundColor: '#0B1120',
      borderRightWidth: 1,
      borderRightColor: '#1E293B',
      paddingVertical: 16,
      paddingHorizontal: 14,
      justifyContent: 'flex-start'
    },
    sidebarOverlay: {
      position: 'absolute',
      top: 0,
      left: 0,
      bottom: 0,
      zIndex: 100,
      elevation: 100,
      shadowColor: '#000',
      shadowOffset: {
        width: 4,
        height: 0
      },
      shadowOpacity: 0.5,
      shadowRadius: 12
    },
    sidebarBackdrop: {
      position: 'absolute',
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      backgroundColor: 'rgba(0,0,0,0.55)',
      zIndex: 99
    },
    sidebarHeader: {
      flexDirection: 'row',
      alignItems: 'center',
      marginBottom: 16,
      paddingBottom: 14,
      borderBottomWidth: 1,
      borderBottomColor: '#1E293B'
    },
    sidebarBrandTitle: {
      fontSize: 16,
      fontWeight: '800',
      color: '#F8FAFC',
      letterSpacing: 0.3
    },
    sidebarBrandSub: {
      fontSize: 11,
      fontWeight: '600',
      color: '#64748B',
      marginTop: 1
    },
    sidebarCloseBtn: {
      padding: 4
    },
    sidebarDbBadge: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: 'rgba(30, 41, 59, 0.6)',
      borderWidth: 1,
      borderColor: '#334155',
      borderRadius: 8,
      paddingHorizontal: 8,
      paddingVertical: 5,
      marginBottom: 20
    },
    sidebarNav: {
      flex: 1,
      marginTop: 4
    },
    sidebarNavLabel: {
      fontSize: 9,
      fontWeight: '800',
      color: '#475569',
      letterSpacing: 1.2,
      marginBottom: 10,
      paddingLeft: 4
    },
    sidebarNavItem: {
      flexDirection: 'row',
      alignItems: 'center',
      paddingVertical: 11,
      paddingHorizontal: 12,
      borderRadius: 10,
      marginBottom: 4
    },
    sidebarNavItemActive: {
      backgroundColor: 'rgba(99, 102, 241, 0.12)',
      borderWidth: 1,
      borderColor: 'rgba(99, 102, 241, 0.2)'
    },
    sidebarNavText: {
      fontSize: 13,
      fontWeight: '600',
      color: '#64748B',
      marginLeft: 10
    },
    sidebarNavTextActive: {
      color: '#C7D2FE',
      fontWeight: '700'
    },
    sidebarFooter: {
      paddingTop: 14,
      borderTopWidth: 1,
      borderTopColor: '#1E293B'
    },
    sidebarRoleBadge: {
      flexDirection: 'row',
      alignItems: 'center',
      paddingHorizontal: 10,
      paddingVertical: 7,
      borderRadius: 8,
      borderWidth: 1,
      marginBottom: 8
    },
    sidebarRoleText: {
      fontSize: 10,
      fontWeight: '800',
      letterSpacing: 0.5
    },
    sidebarInfoBtn: {
      flexDirection: 'row',
      alignItems: 'center',
      paddingVertical: 6,
      paddingHorizontal: 4
    },
    sidebarInfoText: {
      fontSize: 12,
      color: '#64748B',
      fontWeight: '600',
      marginLeft: 8
    },
    // Main content area (right of sidebar)
    mainContentArea: {
      flex: 1,
      backgroundColor: '#0F172A'
    },
    hamburgerBtn: {
      marginRight: 10,
      padding: 2
    },
    // App Header Styles
    appHeaderBar: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      paddingHorizontal: 18,
      paddingVertical: 14,
      borderBottomWidth: 1,
      borderBottomColor: '#1E293B',
      backgroundColor: '#0F172A'
    },
    appHeaderLogoContainer: {
      flexDirection: 'row',
      alignItems: 'center'
    },
    appHeaderTitle: {
      fontSize: 16,
      fontWeight: '800',
      color: '#F8FAFC',
      letterSpacing: 0.3
    },
    // Header Network Sync Badge Styles
    headerNetworkBadge: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: 'rgba(30, 41, 59, 0.5)',
      borderWidth: 1,
      borderColor: '#334155',
      borderRadius: 8,
      paddingHorizontal: 6,
      paddingVertical: 2,
      marginTop: 4,
      alignSelf: 'flex-start'
    },
    networkStatusIndicatorDot: {
      width: 6,
      height: 6,
      borderRadius: 3,
      marginRight: 6
    },
    networkStatusDotOnline: {
      backgroundColor: '#10B981' // Pulsing green online
    },
    networkStatusDotConnecting: {
      backgroundColor: '#F59E0B' // Amber connecting
    },
    networkStatusDotOffline: {
      backgroundColor: '#64748B' // Gray offline / fallback local
    },
    headerNetworkText: {
      fontSize: 9,
      fontWeight: '700',
      color: '#94A3B8',
      textTransform: 'uppercase',
      letterSpacing: 0.3
    },
    adminBadge: {
      backgroundColor: 'rgba(99, 102, 241, 0.15)',
      paddingHorizontal: 8,
      paddingVertical: 3,
      borderRadius: 8,
      marginLeft: 10,
      borderWidth: 1,
      borderColor: 'rgba(99, 102, 241, 0.3)'
    },
    adminBadgeText: {
      fontSize: 10,
      fontWeight: '700',
      color: '#818CF8',
      textTransform: 'uppercase',
      letterSpacing: 0.5
    },
    infoBtn: {
      padding: 4
    },
    // Main Scroll View Content Setup
    mainScroll: {
      flex: 1
    },
    mainScrollContent: {
      paddingBottom: 24
    },
    tabContentContainer: {
      padding: 16,
      paddingBottom: 20
    },
    // Section Label Styling
    sectionHeaderLabel: {
      fontSize: 14,
      fontWeight: '700',
      color: '#94A3B8',
      textTransform: 'uppercase',
      letterSpacing: 1,
      marginTop: 18,
      marginBottom: 10,
      paddingLeft: 2
    },
    /* =================================== */
    /* --------- DASHBOARD SPECIFIC ------ */
    /* =================================== */

    // Date Horizontal Navigation Bar
    dateBarContainer: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: '#1E293B',
      borderRadius: 16,
      padding: 8,
      marginBottom: 14,
      borderWidth: 1,
      borderColor: '#334155'
    },
    dateBarScroll: {
      paddingRight: 10
    },
    dateBarItem: {
      alignItems: 'center',
      justifyContent: 'center',
      width: 52,
      height: 64,
      borderRadius: 12,
      marginRight: 8,
      backgroundColor: '#0F172A'
    },
    dateBarItemSelected: {
      backgroundColor: '#6366F1' // Active background
    },
    dateBarItemToday: {
      borderWidth: 1.5,
      borderColor: '#334155'
    },
    dateBarDayName: {
      fontSize: 11,
      color: '#64748B',
      textTransform: 'uppercase',
      fontWeight: '600',
      marginBottom: 2
    },
    dateBarDayNum: {
      fontSize: 16,
      color: '#94A3B8',
      fontWeight: '700'
    },
    dateBarTextSelected: {
      color: '#FFFFFF'
    },
    dateBarTextToday: {
      color: '#F8FAFC'
    },
    todayIndicatorDot: {
      width: 4,
      height: 4,
      borderRadius: 2,
      backgroundColor: '#6366F1',
      position: 'absolute',
      bottom: 5
    },
    todayIndicatorDotSelected: {
      backgroundColor: '#FFFFFF'
    },
    customDateIconBtn: {
      height: 48,
      width: 48,
      borderRadius: 12,
      backgroundColor: '#0F172A',
      justifyContent: 'center',
      alignItems: 'center',
      borderLeftWidth: 1,
      borderLeftColor: '#334155',
      marginLeft: 4
    },
    // Active filter banner text
    activeFilterBanner: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: '#1E293B',
      paddingVertical: 10,
      paddingHorizontal: 14,
      borderRadius: 10,
      marginBottom: 16,
      borderWidth: 1,
      borderColor: '#334155'
    },
    activeFilterText: {
      color: '#94A3B8',
      fontSize: 13,
      marginLeft: 8
    },
    activeFilterBold: {
      fontWeight: '700',
      color: '#F8FAFC'
    },
    // Stats Grid Section
    statsGrid: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      marginBottom: 16
    },
    statSquareCard: {
      flex: 1,
      backgroundColor: '#1E293B',
      borderRadius: 16,
      padding: 12,
      marginHorizontal: 4,
      alignItems: 'center',
      borderWidth: 1,
      borderColor: '#334155'
    },
    statIconFrame: {
      width: 36,
      height: 36,
      borderRadius: 18,
      justifyContent: 'center',
      alignItems: 'center',
      marginBottom: 8
    },
    statBigValue: {
      fontSize: 18,
      fontWeight: '800',
      color: '#F8FAFC',
      marginBottom: 4
    },
    statLabel: {
      fontSize: 11,
      fontWeight: '700',
      color: '#94A3B8',
      marginBottom: 2
    },
    statSubLabel: {
      fontSize: 9,
      color: '#64748B',
      textAlign: 'center'
    },
    // Export Sheet Bar Style
    autoRoomNameCard: {
      backgroundColor: 'rgba(16, 185, 129, 0.08)',
      borderColor: 'rgba(16, 185, 129, 0.2)',
      borderWidth: 1,
      borderRadius: 12,
      padding: 12,
      marginTop: 12,
      flexDirection: 'row',
      alignItems: 'center'
    },
    autoRoomNameText: {
      color: '#E2E8F0',
      fontSize: 14,
      fontFamily: 'System'
    },
    autoRoomNameBold: {
      color: '#34D399',
      fontWeight: '700'
    },
    downloadReportBarButton: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: '#10B981',
      // Excel Green
      paddingVertical: 14,
      borderRadius: 14,
      marginBottom: 18,
      borderWidth: 1,
      borderColor: '#059669',
      elevation: 3,
      shadowColor: '#10B981',
      shadowOffset: {
        width: 0,
        height: 2
      },
      shadowOpacity: 0.25,
      shadowRadius: 3.84
    },
    downloadReportButtonText: {
      color: '#FFFFFF',
      fontWeight: '700',
      fontSize: 14,
      marginLeft: 10
    },
    // Occupied Guest Cards Setup
    guestDetailCard: {
      backgroundColor: '#1E293B',
      borderRadius: 16,
      borderWidth: 1,
      borderColor: '#334155',
      padding: 16,
      marginBottom: 16,
      elevation: 2,
      shadowColor: '#000000',
      shadowOffset: {
        width: 0,
        height: 2
      },
      shadowOpacity: 0.2,
      shadowRadius: 3
    },
    guestCardHeader: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center'
    },
    guestRoomLabelGroup: {
      flexDirection: 'row',
      alignItems: 'center'
    },
    roomBadgeFrame: {
      width: 44,
      height: 44,
      borderRadius: 12,
      backgroundColor: '#6366F1',
      justifyContent: 'center',
      alignItems: 'center'
    },
    roomBadgeText: {
      fontSize: 16,
      fontWeight: '800',
      color: '#FFFFFF'
    },
    guestRoomClass: {
      fontSize: 14,
      fontWeight: '700',
      color: '#F8FAFC'
    },
    guestRoomFloor: {
      fontSize: 11,
      color: '#64748B',
      marginTop: 2
    },
    stayTypeBadge: {
      paddingHorizontal: 8,
      paddingVertical: 3,
      borderRadius: 8,
      borderWidth: 1
    },
    stayTypeBadgeFull: {
      backgroundColor: 'rgba(99, 102, 241, 0.15)',
      borderColor: 'rgba(99, 102, 241, 0.3)'
    },
    stayTypeBadgePartial: {
      backgroundColor: 'rgba(245, 158, 11, 0.15)',
      borderColor: 'rgba(245, 158, 11, 0.3)'
    },
    stayTypeBadgeText: {
      fontSize: 9,
      fontWeight: '700'
    },
    stayTypeBadgeTextFull: {
      color: '#818CF8'
    },
    stayTypeBadgeTextPartial: {
      color: '#FBBF24'
    },
    bookingModeBadge: {
      paddingHorizontal: 8,
      paddingVertical: 3,
      borderRadius: 8,
      borderWidth: 1,
      alignItems: 'center',
      justifyContent: 'center'
    },
    bookingModeBadgeText: {
      fontSize: 9,
      fontWeight: '800',
      textTransform: 'uppercase',
      letterSpacing: 0.3
    },
    guestCardDivider: {
      height: 1,
      backgroundColor: '#334155',
      marginVertical: 12
    },
    guestCardBody: {
      paddingLeft: 2
    },
    detailDataRow: {
      flexDirection: 'row',
      marginBottom: 10,
      alignItems: 'flex-start'
    },
    detailIcon: {
      marginTop: 2,
      marginRight: 12
    },
    detailLabelText: {
      fontSize: 10,
      color: '#64748B',
      fontWeight: '600',
      textTransform: 'uppercase'
    },
    detailValueText: {
      fontSize: 13,
      color: '#CBD5E1',
      fontWeight: '500',
      marginTop: 2
    },
    // Comment sub box on card
    commentContainerBox: {
      marginTop: 8,
      backgroundColor: '#0F172A',
      borderRadius: 10,
      borderWidth: 1,
      borderColor: '#334155',
      padding: 10
    },
    commentHeaderRow: {
      flexDirection: 'row',
      alignItems: 'center',
      marginBottom: 4
    },
    commentHeaderTitleText: {
      fontSize: 10,
      fontWeight: '700',
      color: '#94A3B8',
      textTransform: 'uppercase',
      marginLeft: 6
    },
    commentBodyText: {
      fontSize: 12,
      color: '#CBD5E1',
      lineHeight: 16
    },
    guestCardFooter: {
      marginTop: 14,
      paddingTop: 12,
      borderTopWidth: 1,
      borderTopColor: '#334155',
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center'
    },
    guestCardFooterRightActions: {
      flexDirection: 'row',
      alignItems: 'center'
    },
    ledgerDeleteBtn: {
      width: 32,
      height: 32,
      borderRadius: 8,
      backgroundColor: 'rgba(244, 63, 94, 0.1)',
      borderWidth: 1,
      borderColor: 'rgba(244, 63, 94, 0.2)',
      justifyContent: 'center',
      alignItems: 'center',
      cursor: 'pointer'
    },
    priceContainer: {
      flexDirection: 'column'
    },
    priceSubText: {
      fontSize: 10,
      color: '#64748B',
      fontWeight: '600',
      textTransform: 'uppercase'
    },
    priceMainText: {
      fontSize: 18,
      fontWeight: '800',
      color: '#10B981',
      marginTop: 1
    },
    checkInLogFrame: {
      alignItems: 'flex-end'
    },
    checkInLogTitle: {
      fontSize: 9,
      color: '#64748B',
      textTransform: 'uppercase'
    },
    checkInLogTime: {
      fontSize: 11,
      color: '#94A3B8',
      fontWeight: '500',
      marginTop: 2
    },
    // Empty Ledger State Layout
    emptyCardContainer: {
      backgroundColor: '#1E293B',
      borderRadius: 16,
      borderWidth: 1,
      borderColor: '#334155',
      padding: 30,
      alignItems: 'center',
      marginTop: 10
    },
    emptyTitle: {
      fontSize: 16,
      fontWeight: '700',
      color: '#F8FAFC',
      marginTop: 14,
      marginBottom: 6
    },
    emptyDesc: {
      fontSize: 12,
      color: '#64748B',
      textAlign: 'center',
      marginBottom: 18,
      lineHeight: 18
    },
    emptyCtaButton: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: '#6366F1',
      paddingVertical: 10,
      paddingHorizontal: 16,
      borderRadius: 10
    },
    emptyCtaText: {
      color: '#FFFFFF',
      fontWeight: '700',
      fontSize: 13,
      marginLeft: 6
    },
    /* ================================== */
    /* --------- CHECK-IN FORM FORM ----- */
    /* ================================== */

    // Card wrappers
    formInputGroupCard: {
      backgroundColor: '#1E293B',
      borderRadius: 16,
      borderWidth: 1,
      borderColor: '#334155',
      padding: 16,
      marginBottom: 16
    },
    inputFieldFrame: {
      marginBottom: 16
    },
    inputLabel: {
      fontSize: 13,
      fontWeight: '700',
      color: '#CBD5E1',
      marginBottom: 8
    },
    mandatoryStar: {
      color: '#EF4444'
    },
    optionalBadge: {
      color: '#64748B',
      fontWeight: '500',
      fontSize: 11
    },
    inputBoxWrapper: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: '#0F172A',
      borderRadius: 12,
      borderWidth: 1,
      borderColor: '#334155',
      height: 48,
      paddingHorizontal: 12
    },
    inputBoxIcon: {
      marginRight: 10
    },
    currencySymbolPreText: {
      color: '#FBBF24',
      // Amber pre-text for Rupee
      fontSize: 16,
      fontWeight: '800',
      marginRight: 4
    },
    formTextInput: {
      flex: 1,
      color: '#F8FAFC',
      fontSize: 14,
      height: '100%'
    },
    // Picklist custom triggers styles
    picklistTriggerButton: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      backgroundColor: '#0F172A',
      borderRadius: 12,
      borderWidth: 1,
      borderColor: '#334155',
      height: 48,
      paddingHorizontal: 12
    },
    picklistTriggerLeft: {
      flexDirection: 'row',
      alignItems: 'center'
    },
    picklistTriggerValueText: {
      color: '#F8FAFC',
      fontSize: 14,
      fontWeight: '600'
    },
    // Guests count stepper controls
    numGuestsStepperWrapper: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: '#0F172A',
      borderRadius: 12,
      borderWidth: 1,
      borderColor: '#334155',
      padding: 6,
      justifyContent: 'space-between'
    },
    stepperButton: {
      width: 36,
      height: 36,
      borderRadius: 10,
      backgroundColor: '#1E293B',
      justifyContent: 'center',
      alignItems: 'center'
    },
    stepperCountDisplay: {
      flexDirection: 'row',
      alignItems: 'baseline'
    },
    stepperText: {
      fontSize: 18,
      fontWeight: '800',
      color: '#F8FAFC'
    },
    stepperSubText: {
      fontSize: 11,
      color: '#64748B',
      marginLeft: 6,
      fontWeight: '600'
    },
    // Toggle switch segments for Full vs Partial
    stayTypeSegmentedBar: {
      flexDirection: 'row',
      backgroundColor: '#1E293B',
      borderRadius: 14,
      padding: 4,
      marginBottom: 14,
      borderWidth: 1,
      borderColor: '#334155'
    },
    stayTypeSegment: {
      flex: 1,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      paddingVertical: 10,
      borderRadius: 10
    },
    stayTypeSegmentActive: {
      backgroundColor: '#6366F1'
    },
    stayTypeSegmentText: {
      fontSize: 13,
      fontWeight: '700',
      color: '#94A3B8',
      marginLeft: 6
    },
    stayTypeSegmentTextActive: {
      color: '#FFFFFF'
    },
    // Date selections wrappers
    schedulerRowContainer: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between'
    },
    dateSelectorField: {
      flex: 1
    },
    dateSelectorLabel: {
      fontSize: 11,
      fontWeight: '600',
      color: '#64748B',
      textTransform: 'uppercase',
      marginBottom: 6
    },
    dateSelectorContent: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: '#0F172A',
      height: 48,
      borderRadius: 12,
      borderWidth: 1,
      borderColor: '#334155',
      paddingHorizontal: 12
    },
    dateSelectorValue: {
      color: '#F8FAFC',
      fontSize: 13,
      fontWeight: '600',
      marginLeft: 8
    },
    calendarLinkArrow: {
      paddingHorizontal: 10,
      justifyContent: 'center'
    },
    durationSumBar: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: 'rgba(245, 158, 11, 0.1)',
      paddingVertical: 8,
      borderRadius: 8,
      marginTop: 14,
      borderWidth: 1,
      borderColor: 'rgba(245, 158, 11, 0.2)'
    },
    durationSumText: {
      fontSize: 12,
      color: '#CBD5E1',
      marginLeft: 6
    },
    durationSumHighlight: {
      fontWeight: '700',
      color: '#FBBF24'
    },
    // Time preset buttons (Partial stay)
    presetHeadingLabel: {
      fontSize: 11,
      fontWeight: '600',
      color: '#64748B',
      textTransform: 'uppercase',
      marginTop: 14,
      marginBottom: 8
    },
    presetBlocksContainer: {
      flexDirection: 'row',
      flexWrap: 'wrap'
    },
    presetBadge: {
      backgroundColor: '#0F172A',
      borderWidth: 1,
      borderColor: '#334155',
      paddingHorizontal: 10,
      paddingVertical: 6,
      borderRadius: 8,
      marginRight: 6,
      marginBottom: 6
    },
    presetBadgeActive: {
      backgroundColor: '#F59E0B',
      borderColor: '#D97706'
    },
    presetBadgeText: {
      fontSize: 11,
      color: '#94A3B8',
      fontWeight: '600'
    },
    presetBadgeTextActive: {
      color: '#FFFFFF',
      fontWeight: '700'
    },
    // Room Inventory header & grid styles
    roomSelectHeaderRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginTop: 18
    },
    roomColorLegendRow: {
      flexDirection: 'row',
      alignItems: 'center'
    },
    legendColorBoxSquareAvailable: {
      width: 10,
      height: 10,
      borderRadius: 3,
      backgroundColor: '#1E293B',
      borderWidth: 1.5,
      borderColor: '#10B981'
    },
    legendColorBoxSquareOccupied: {
      width: 10,
      height: 10,
      borderRadius: 3,
      backgroundColor: '#1E293B',
      borderWidth: 1.5,
      borderColor: 'rgba(239, 68, 110, 0.4)'
    },
    legendText: {
      fontSize: 10,
      color: '#64748B',
      fontWeight: '600',
      marginLeft: 4
    },
    conflictGridInstructions: {
      fontSize: 11,
      color: '#64748B',
      fontStyle: 'italic',
      marginBottom: 10,
      marginTop: -2,
      paddingLeft: 2
    },
    roomsGridContainer: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      justifyContent: 'space-between',
      marginBottom: 16
    },
    roomCardButton: {
      width: '23%',
      // 4 columns per row layout
      backgroundColor: '#1E293B',
      borderRadius: 12,
      borderWidth: 1.5,
      borderColor: '#10B981',
      // Default available
      padding: 10,
      marginBottom: 10,
      alignItems: 'center'
    },
    roomCardButtonOccupied: {
      borderColor: 'rgba(239, 68, 68, 0.15)',
      backgroundColor: '#1E293B',
      opacity: 0.45
    },
    roomCardButtonSelected: {
      borderColor: '#6366F1',
      backgroundColor: 'rgba(99, 102, 241, 0.15)'
    },
    roomCardHeader: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      width: '100%',
      marginBottom: 4
    },
    roomCardNumberText: {
      fontSize: 14,
      fontWeight: '800',
      color: '#10B981'
    },
    roomCardNumberTextOccupied: {
      color: '#EF4444'
    },
    roomCardNumberTextSelected: {
      color: '#818CF8'
    },
    roomCardTypeText: {
      fontSize: 9,
      color: '#94A3B8',
      fontWeight: '500',
      marginBottom: 4
    },
    roomCardTypeTextOccupied: {
      color: '#64748B'
    },
    roomCardTypeTextSelected: {
      color: '#CBD5E1'
    },
    roomCardPriceText: {
      fontSize: 10,
      fontWeight: '700',
      color: '#E2E8F0'
    },
    roomCardPriceTextOccupied: {
      color: '#64748B'
    },
    roomCardPriceTextSelected: {
      color: '#FFFFFF'
    },
    // Amount custom layouts
    amountHeaderAndOverideRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: 8
    },
    billingReferenceContainer: {
      flexDirection: 'row',
      alignItems: 'center',
      marginTop: 8
    },
    billingExplainerText: {
      fontSize: 11,
      color: '#94A3B8',
      fontStyle: 'italic',
      marginLeft: 5
    },
    // Form Submit Section
    submitSectionGroup: {
      marginTop: 10,
      marginBottom: 24
    },
    completeCheckInButton: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: '#6366F1',
      paddingVertical: 14,
      borderRadius: 14,
      elevation: 4,
      shadowColor: '#6366F1',
      shadowOffset: {
        width: 0,
        height: 3
      },
      shadowOpacity: 0.3,
      shadowRadius: 4.84,
      marginBottom: 12
    },
    completeCheckInButtonText: {
      color: '#FFFFFF',
      fontSize: 15,
      fontWeight: '800',
      letterSpacing: 0.5
    },
    resetFormBtn: {
      paddingVertical: 10,
      alignItems: 'center'
    },
    resetFormBtnText: {
      color: '#64748B',
      fontWeight: '600',
      fontSize: 13
    },
    /* (Bottom tab bar removed — sidebar navigation is used instead) */

    /* =================================== */
    /* --------- CALENDAR MODAL CARD ----- */
    /* =================================== */
    modalOverlay: {
      flex: 1,
      backgroundColor: 'rgba(0, 0, 0, 0.75)',
      // Dim overlay
      justifyContent: 'center',
      alignItems: 'center',
      padding: 16
    },
    calendarCard: {
      width: '100%',
      maxWidth: 340,
      backgroundColor: '#1E293B',
      borderRadius: 24,
      borderWidth: 1,
      borderColor: '#334155',
      padding: 20,
      elevation: 24,
      shadowColor: '#000000',
      shadowOffset: {
        width: 0,
        height: 12
      },
      shadowOpacity: 0.58,
      shadowRadius: 16.00
    },
    calendarHeader: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: 16
    },
    calendarArrowBtn: {
      padding: 6,
      backgroundColor: '#0F172A',
      borderRadius: 10,
      borderWidth: 1,
      borderColor: '#334155'
    },
    calendarHeaderTitle: {
      fontSize: 16,
      fontWeight: '800',
      color: '#F8FAFC'
    },
    weekDaysRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      marginBottom: 10,
      borderBottomWidth: 1,
      borderBottomColor: '#334155',
      paddingBottom: 6
    },
    weekDayText: {
      width: 36,
      textAlign: 'center',
      fontSize: 11,
      fontWeight: '700',
      color: '#64748B'
    },
    daysGrid: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      justifyContent: 'space-between'
    },
    dayGridCell: {
      width: 36,
      height: 36,
      justifyContent: 'center',
      alignItems: 'center',
      borderRadius: 10,
      marginBottom: 6
    },
    dayGridCellEmpty: {
      width: 36,
      height: 36,
      marginBottom: 6
    },
    dayGridCellSelected: {
      backgroundColor: '#6366F1'
    },
    dayGridCellToday: {
      borderWidth: 1.5,
      borderColor: '#818CF8'
    },
    dayGridNumber: {
      fontSize: 13,
      fontWeight: '600',
      color: '#94A3B8'
    },
    dayGridNumberSelected: {
      color: '#FFFFFF',
      fontWeight: '800'
    },
    dayGridNumberToday: {
      color: '#F8FAFC',
      fontWeight: '800'
    },
    calendarCloseBtn: {
      marginTop: 14,
      paddingVertical: 12,
      alignItems: 'center',
      backgroundColor: '#0F172A',
      borderRadius: 12,
      borderWidth: 1,
      borderColor: '#334155'
    },
    calendarCloseText: {
      color: '#94A3B8',
      fontWeight: '700',
      fontSize: 13
    },
    /* ================================== */
    /* --------- PICKLIST MODAL CARD ----- */
    /* ================================== */
    picklistCard: {
      width: '100%',
      maxWidth: 320,
      backgroundColor: '#1E293B',
      borderRadius: 20,
      borderWidth: 1,
      borderColor: '#334155',
      padding: 16,
      elevation: 20,
      shadowColor: '#000000',
      shadowOffset: {
        width: 0,
        height: 10
      },
      shadowOpacity: 0.4,
      shadowRadius: 10,
      maxHeight: '75%' // Ensure scroll works if list is long
    },
    picklistModalHeader: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: 12,
      borderBottomWidth: 1,
      borderBottomColor: '#334155',
      paddingBottom: 10
    },
    picklistModalTitle: {
      fontSize: 15,
      fontWeight: '800',
      color: '#F8FAFC'
    },
    picklistScrollView: {
      marginBottom: 10
    },
    picklistItemRow: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      paddingVertical: 12,
      paddingHorizontal: 8,
      borderRadius: 10,
      marginBottom: 4
    },
    picklistItemRowSelected: {
      backgroundColor: 'rgba(99, 102, 241, 0.1)'
    },
    picklistItemText: {
      fontSize: 14,
      color: '#CBD5E1',
      fontWeight: '500'
    },
    picklistItemTextSelected: {
      color: '#818CF8',
      fontWeight: '700'
    },
    // Header Actions
    headerRightActions: {
      flexDirection: 'row',
      alignItems: 'center'
    },
    roleBadgeHeaderButton: {
      flexDirection: 'row',
      alignItems: 'center',
      paddingHorizontal: 8,
      paddingVertical: 4,
      borderRadius: 8,
      marginRight: 6,
      borderWidth: 1
    },
    roleBadgeManager: {
      backgroundColor: 'rgba(99, 102, 241, 0.15)',
      borderColor: 'rgba(99, 102, 241, 0.3)'
    },
    roleBadgeAdmin: {
      backgroundColor: 'rgba(52, 211, 153, 0.15)',
      borderColor: 'rgba(52, 211, 153, 0.3)'
    },
    roleBadgeText: {
      fontSize: 9,
      fontWeight: '800',
      letterSpacing: 0.5
    },
    roleBadgeTextManager: {
      color: '#818CF8'
    },
    roleBadgeTextAdmin: {
      color: '#34D399'
    },
    // Password Verification Modal
    passwordModalCard: {
      width: '100%',
      maxWidth: 290,
      backgroundColor: '#1E293B',
      borderRadius: 16,
      borderWidth: 1,
      borderColor: '#334155',
      padding: 18,
      elevation: 20,
      shadowColor: '#000000',
      shadowOffset: {
        width: 0,
        height: 10
      },
      shadowOpacity: 0.4,
      shadowRadius: 10
    },
    passwordModalHeader: {
      flexDirection: 'row',
      alignItems: 'center',
      marginBottom: 10
    },
    passwordModalTitle: {
      fontSize: 16,
      fontWeight: '800',
      color: '#F8FAFC'
    },
    passwordModalDesc: {
      fontSize: 12,
      color: '#94A3B8',
      lineHeight: 16,
      marginBottom: 14
    },
    passwordModalActions: {
      flexDirection: 'row',
      justifyContent: 'flex-end',
      alignItems: 'center',
      marginTop: 4
    },
    passwordModalCancelBtn: {
      paddingHorizontal: 12,
      paddingVertical: 8,
      marginRight: 8
    },
    passwordModalCancelText: {
      color: '#94A3B8',
      fontSize: 12,
      fontWeight: '600'
    },
    passwordModalConfirmBtn: {
      backgroundColor: '#6366F1',
      paddingHorizontal: 14,
flexWrap: 'wrap',
      justifyContent: 'space-between'
    },
    dayGridCell: {
      width: 36,
      height: 36,
      justifyContent: 'center',
      alignItems: 'center',
      borderRadius: 10,
      marginBottom: 6
    },
    dayGridCellEmpty: {
      width: 36,
      height: 36,
      marginBottom: 6
    },
    dayGridCellSelected: {
      backgroundColor: '#6366F1'
    },
    dayGridCellToday: {
      borderWidth: 1.5,
      borderColor: '#818CF8'
    },
    dayGridNumber: {
      fontSize: 13,
      fontWeight: '600',
      color: '#94A3B8'
    },
    dayGridNumberSelected: {
      color: '#FFFFFF',
      fontWeight: '800'
    },
    dayGridNumberToday: {
      color: '#F8FAFC',
      fontWeight: '800'
    },
    calendarCloseBtn: {
      marginTop: 14,
      paddingVertical: 12,
      alignItems: 'center',
      backgroundColor: '#0F172A',
      borderRadius: 12,
      borderWidth: 1,
      borderColor: '#334155'
    },
    calendarCloseText: {
      color: '#94A3B8',
      fontWeight: '700',
      fontSize: 13
    },
    /* ================================== */
    /* --------- PICKLIST MODAL CARD ----- */
    /* ================================== */
    picklistCard: {
      width: '100%',
      maxWidth: 320,
      backgroundColor: '#1E293B',
      borderRadius: 20,
      borderWidth: 1,
      borderColor: '#334155',
      padding: 16,
      elevation: 20,
      shadowColor: '#000000',
      shadowOffset: {
        width: 0,
        height: 10
      },
      shadowOpacity: 0.4,
      shadowRadius: 10,
      maxHeight: '75%' // Ensure scroll works if list is long
    },
    picklistModalHeader: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: 12,
      borderBottomWidth: 1,
      borderBottomColor: '#334155',
      paddingBottom: 10
    },
    picklistModalTitle: {
      fontSize: 15,
      fontWeight: '800',
      color: '#F8FAFC'
    },
    picklistScrollView: {
      marginBottom: 10
    },
    picklistItemRow: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      paddingVertical: 12,
      paddingHorizontal: 8,
      borderRadius: 10,
      marginBottom: 4
    },
    picklistItemRowSelected: {
      backgroundColor: 'rgba(99, 102, 241, 0.1)'
    },
    picklistItemText: {
      fontSize: 14,
      color: '#CBD5E1',
      fontWeight: '500'
    },
    picklistItemTextSelected: {
      color: '#818CF8',
      fontWeight: '700'
    },
    // Header Actions
    headerRightActions: {
      flexDirection: 'row',
      alignItems: 'center'
    },
    roleBadgeHeaderButton: {
      flexDirection: 'row',
      alignItems: 'center',
      paddingHorizontal: 8,
      paddingVertical: 4,
      borderRadius: 8,
      marginRight: 6,
      borderWidth: 1
    },
    roleBadgeManager: {
      backgroundColor: 'rgba(99, 102, 241, 0.15)',
      borderColor: 'rgba(99, 102, 241, 0.3)'
    },
    roleBadgeAdmin: {
      backgroundColor: 'rgba(52, 211, 153, 0.15)',
      borderColor: 'rgba(52, 211, 153, 0.3)'
    },
    roleBadgeText: {
      fontSize: 9,
      fontWeight: '800',
      letterSpacing: 0.5
    },
    roleBadgeTextManager: {
      color: '#818CF8'
    },
    roleBadgeTextAdmin: {
      color: '#34D399'
    },
    // Password Verification Modal
    passwordModalCard: {
      width: '100%',
      maxWidth: 290,
      backgroundColor: '#1E293B',
      borderRadius: 16,
      borderWidth: 1,
      borderColor: '#334155',
      padding: 18,
      elevation: 20,
      shadowColor: '#000000',
      shadowOffset: {
        width: 0,
        height: 10
      },
      shadowOpacity: 0.4,
      shadowRadius: 10
    },
    passwordModalHeader: {
      flexDirection: 'row',
      alignItems: 'center',
      marginBottom: 10
    },
    passwordModalTitle: {
      fontSize: 16,
      fontWeight: '800',
      color: '#F8FAFC'
    },
    passwordModalDesc: {
      fontSize: 12,
      color: '#94A3B8',
      lineHeight: 16,
      marginBottom: 14
    },
    passwordModalActions: {
      flexDirection: 'row',
      justifyContent: 'flex-end',
      alignItems: 'center',
      marginTop: 4
    },
    passwordModalCancelBtn: {
      paddingHorizontal: 12,
      paddingVertical: 8,
      marginRight: 8
    },
    passwordModalCancelText: {
      color: '#94A3B8',
      fontSize: 12,
      fontWeight: '600'
    },
    passwordModalConfirmBtn: {
      backgroundColor: '#6366F1',
      paddingHorizontal: 14,
      paddingVertical: 8,
      borderRadius: 8
    },
    passwordModalConfirmText: {
      color: '#FFFFFF',
      fontSize: 12,
      fontWeight: '700'
    }
  });

export default App;
