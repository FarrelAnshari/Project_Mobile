import React, { useState, useMemo, useCallback, useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  Modal,
  StyleSheet,
  SafeAreaView,
  Linking,
  Share,
  RefreshControl,
  ActivityIndicator,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { ParkingArea, ParkingStatus } from '../models/parking';
import { getParkingAreas, getDemoParkingAreas, ParkingApiError } from '../services/parkingApi';
import { predictionDataToday } from '../data/predictionData';
import { getOccupancyPercent, getStatusFromOccupancy } from '../utils/parkingStatus';
import ParkingCard from '../components/ParkingCard';
import ParkingMap from '../components/ParkingMap';
import SearchBar from '../components/SearchBar';
import StatusBadge from '../components/StatusBadge';
import PredictionChart from '../components/PredictionChart';
import OccupancyBar from '../components/OccupancyBar';
import {
  Colors,
  Spacing,
  FontSize,
  FontWeight,
  BorderRadius,
  Shadow,
} from '../constants/theme';
import { useResponsive } from '../utils/responsive';

