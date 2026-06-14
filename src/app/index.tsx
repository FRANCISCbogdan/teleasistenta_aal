import {
  FontAwesome5,
  Ionicons,
  MaterialCommunityIcons,
} from "@expo/vector-icons";
import React, { useState } from "react";
import {
  Alert,
  Dimensions,
  Image,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
  Modal,
} from "react-native";

const { height, width } = Dimensions.get("window");

export default function App() {
  const [rol, setRol] = useState("");
  const [idIngrijitor, setIdIngrijitor] = useState("");
  const [parola, setParola] = useState("");
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [activeTab, setActiveTab] = useState("home");
  const [activeTabPacient, setActiveTabPacient] = useState("rezumat");

  // State pentru Modalul de Notificari și statusul de "citit"
  const [isNotificationsVisible, setIsNotificationsVisible] = useState(false);
  const [hasNewNotifications, setHasNewNotifications] = useState(true);

  const [tensiuneSistolica, setTensiuneSistolica] = useState("");
  const [tensiuneDiastolica, setTensiuneDiastolica] = useState("");
  const [glicemie, setGlicemie] = useState("");
  const [greutate, setGreutate] = useState("");

  // Date Tratamente Curente
  const [tratamente, setTratamente] = useState([
    { id: 1, nume: "Enalapril 10mg", dozaj: "1 comprimat/zi - Oral", dataIncepere: "01.05.2026", dataPrescriere: "15.05.2026", icon: "pill", rezolvat: false, ora: "" },
    { id: 2, nume: "Metformin 500mg", dozaj: "1 comprimat seara", dataIncepere: "10.02.2026", dataPrescriere: "10.05.2026", icon: "pill", rezolvat: false, ora: "" },
    { id: 3, nume: "Toaletă escare și bandajare", dozaj: "Aplicare unguent local", dataIncepere: "20.05.2026", dataPrescriere: "-", icon: "medical-bag", rezolvat: false, ora: "" },
  ]);

  // Date Istoric Îngrijitor
  const istoricIngrijitor = [
    { id: 1, data: "Ieri, 14 Mai", ora: "09:30", descriere: "Tensiune înregistrată: 135/85 mmHg", tip: "masuratoare", icon: "heart-pulse" },
    { id: 2, data: "Ieri, 14 Mai", ora: "09:35", descriere: "Administrare Enalapril 10mg", tip: "tratament", icon: "pill" },
    { id: 3, data: "13 Mai", ora: "18:00", descriere: "Toaletă escare și bandajare", tip: "tratament", icon: "medical-bag" },
    { id: 4, data: "13 Mai", ora: "08:15", descriere: "Glicemie înregistrată: 105 mg/dL", tip: "masuratoare", icon: "water" },
  ];

  // Date Notificări / Alarme Îngrijitor
  const notificariIngrijitor = [
    { id: 1, titlu: "Alertă Tensiune!", mesaj: "Pacientul Popescu Ion a înregistrat o tensiune de 155/95 mmHg (Peste limita normală).", timp: "Acum 10 min", critic: true },
    { id: 2, titlu: "Atenționare Medicație", mesaj: "Tratamentul 'Metformin' nu a fost bifat seara trecută.", timp: "Acum 12 ore", critic: false },
    { id: 3, titlu: "Senzor Gaz", mesaj: "Verificare periodică efectuată cu succes de sistem. Totul este OK.", timp: "Ieri, 14:00", critic: false },
  ];

  // Date Simulate Pacient
  const recomandariMedic = [
    { id: 1, titlu: "Exerciții cardio ușoare", descriere: "Plimbare zilnică în ritm moderat, minim 30 de minute. Fără efort intens.", doctor: "Dr. Ionescu G.", data: "12 Mai 2026" },
    { id: 2, titlu: "Dietă Hiposodată", descriere: "Reducerea consumului de sare la sub 2g pe zi pentru a regla tensiunea arterială.", doctor: "Dr. Ionescu G.", data: "10 Mai 2026" },
  ];
  const alarmeIstoric = [
    { id: 1, tip: "Tensiune Ridicată", valoare: "155/95 mmHg", data: "14 Mai 2026, 09:30", severitate: "high" },
    { id: 2, tip: "Puls Crescut", valoare: "110 bpm", data: "12 Mai 2026, 18:15", severitate: "medium" },
  ];
  const graficPuls = [72, 75, 88, 74, 110, 73, 76];

  const handleLogin = () => setIsLoggedIn(true);
  
  const handleLogout = () => {
    setIsLoggedIn(false); 
    setRol(""); 
    setTensiuneSistolica(""); 
    setTensiuneDiastolica(""); 
    setGlicemie(""); 
    setGreutate(""); 
    setActiveTab("home"); 
    setActiveTabPacient("rezumat");
    setHasNewNotifications(true); // Resetăm notificările la deconectare
  };

  const handleOpenNotifications = () => {
    setIsNotificationsVisible(true);
    setHasNewNotifications(false); // Ascundem punctul roșu după citire
  };

  const bifeazaTratament = (id) => {
    const acum = new Date();
    const oraActuala = acum.toLocaleTimeString("ro-RO", { hour: "2-digit", minute: "2-digit" });
    setTratamente(tratamente.map((t) => {
      if (t.id === id) return { ...t, rezolvat: !t.rezolvat, ora: !t.rezolvat ? oraActuala : "" };
      return t;
    }));
  };

  const salveazaDateFiziologice = () => {
    if (!tensiuneSistolica || !tensiuneDiastolica || !glicemie || !greutate) {
      Alert.alert("Eroare Validare", "Trebuie completate toate câmpurile fiziologice înainte de salvare.");
      return;
    }
    Alert.alert("Sincronizare Reușită", "Datele au fost înregistrate pe numele pacientului și transmise securizat.");
  };

  // ================= ECRAN ÎNGRIJITOR =================
  if (isLoggedIn && rol === "ingrijitor") {
    return (
      <View style={styles.mainContainer}>
        {/* MODAL PENTRU NOTIFICĂRI / ALARME */}
        <Modal
          animationType="fade"
          transparent={true}
          visible={isNotificationsVisible}
          onRequestClose={() => setIsNotificationsVisible(false)}
        >
          <View style={styles.modalOverlay}>
            <View style={styles.modalContainer}>
              <View style={styles.modalHeader}>
                <Text style={styles.modalTitle}>Alarme și Notificări</Text>
                <TouchableOpacity onPress={() => setIsNotificationsVisible(false)}>
                  <Ionicons name="close-circle" size={28} color="#A0AEC0" />
                </TouchableOpacity>
              </View>
              
              <ScrollView style={{maxHeight: height * 0.5}}>
                {notificariIngrijitor.map((notif) => (
                  <View key={notif.id} style={[styles.notifItem, notif.critic && styles.notifItemCritic]}>
                    <View style={styles.notifIconBox}>
                      <Ionicons name={notif.critic ? "warning" : "information-circle"} size={24} color={notif.critic ? "#E53E3E" : "#3e8b9d"} />
                    </View>
                    <View style={styles.notifContent}>
                      <Text style={[styles.notifTitle, notif.critic && {color: '#E53E3E'}]}>{notif.titlu}</Text>
                      <Text style={styles.notifMessage}>{notif.mesaj}</Text>
                      <Text style={styles.notifTime}>{notif.timp}</Text>
                    </View>
                  </View>
                ))}
              </ScrollView>
              
              <TouchableOpacity style={styles.btnPrimary} onPress={() => setIsNotificationsVisible(false)}>
                <Text style={styles.btnPrimaryText}>Închide Panoul</Text>
              </TouchableOpacity>
            </View>
          </View>
        </Modal>

        {/* HEADER ÎNGRIJITOR */}
        <View style={styles.complexHeader}>
          <View style={styles.headerCircles} />
          <View style={styles.headerContent}>
            <View>
              <Text style={styles.dateText}>Sesiune Securizată Activa</Text>
              <Text style={styles.welcomeText}>Bună, Dorian!</Text>
              <View style={styles.roleBadge}>
                <Text style={styles.roleBadgeText}>Cadru Medical Autorizat</Text>
              </View>
            </View>
            <TouchableOpacity style={styles.notificationBtn} onPress={handleOpenNotifications}>
              <Ionicons name="notifications-outline" size={26} color="#fff" />
              {/* Punctul roșu este afișat doar dacă sunt notificări noi */}
              {hasNewNotifications && <View style={styles.notificationDot} />}
            </TouchableOpacity>
          </View>
        </View>

        {/* CONȚINUT DINAMIC */}
        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
          
          {activeTab === "home" && (
            <View>
              <View style={styles.patientCard}>
                <View style={styles.patientTopRow}>
                  <View style={styles.patientAvatar}>
                    <Text style={styles.patientAvatarText}>IP</Text>
                  </View>
                  <View style={styles.patientInfo}>
                    <Text style={styles.patientName}>Popescu Ion</Text>
                    <Text style={styles.patientDetails}>
                      Sex: Masculin • Data Nașterii: 12.05.1948 (78 ani)
                    </Text>
                  </View>
                </View>

                <View style={styles.divider} />

                <View style={styles.clinicalAlertsContainer}>
                  <View style={styles.clinicalBadgeAlert}>
                    <MaterialCommunityIcons name="alert-circle-outline" size={16} color="#E53E3E" />
                    <Text style={styles.clinicalBadgeTextAlert}>Alergii Active: Penicilină</Text>
                  </View>
                  <View style={styles.clinicalBadgeInfo}>
                    <Ionicons name="medical-outline" size={16} color="#1a4c78" />
                    <Text style={styles.clinicalBadgeTextInfo}>Afecțiuni: HTA, Diabet Tip 2</Text>
                  </View>
                </View>
              </View>

              <View style={styles.sectionHeaderRow}>
                <Text style={styles.sectionTitle}>Culegere Date Fiziologice</Text>
              </View>

              <View style={styles.formCard}>
                <View style={styles.inputBlock}>
                  <View style={styles.inputBlockHeader}>
                    <Text style={styles.inputLabel}>Tensiune Arterială (TA)</Text>
                  </View>
                  <View style={styles.complexInputRow}>
                    <MaterialCommunityIcons name="heart-pulse" size={22} color="#3e8b9d" style={styles.iconSpaced} />
                    <TextInput style={styles.flexInput} placeholder="Sistolică" keyboardType="numeric" value={tensiuneSistolica} onChangeText={setTensiuneSistolica} />
                    <Text style={styles.slash}>/</Text>
                    <TextInput style={styles.flexInput} placeholder="Diastolică" keyboardType="numeric" value={tensiuneDiastolica} onChangeText={setTensiuneDiastolica} />
                  </View>
                </View>

                <View style={styles.inputBlock}>
                  <Text style={styles.inputLabel}>Glicemie (mg/dL)</Text>
                  <View style={styles.complexInputRow}>
                    <MaterialCommunityIcons name="water" size={22} color="#3e8b9d" style={styles.iconSpaced} />
                    <TextInput style={styles.fullInput} placeholder="Ex: 105" keyboardType="numeric" value={glicemie} onChangeText={setGlicemie} />
                  </View>
                </View>

                <View style={styles.inputBlock}>
                  <Text style={styles.inputLabel}>Greutate (Kg)</Text>
                  <View style={styles.complexInputRow}>
                    <FontAwesome5 name="weight" size={18} color="#3e8b9d" style={styles.iconSpaced} />
                    <TextInput style={styles.fullInput} placeholder="Ex: 75.5" keyboardType="numeric" value={greutate} onChangeText={setGreutate} />
                  </View>
                </View>

                <TouchableOpacity style={styles.actionButton} onPress={salveazaDateFiziologice}>
                  <Ionicons name="save-outline" size={20} color="#fff" style={{ marginRight: 8 }} />
                  <Text style={styles.actionButtonText}>Salvează Măsurătorile</Text>
                </TouchableOpacity>
              </View>

              <View style={styles.sectionHeaderRow}>
                <Text style={styles.sectionTitle}>Medicație și Manopere Curente</Text>
              </View>

              {tratamente.map((t) => (
                <TouchableOpacity activeOpacity={0.7} key={t.id} style={[styles.taskCard, t.rezolvat && styles.taskCardDone]} onPress={() => bifeazaTratament(t.id)}>
                  <View style={styles.taskInfo}>
                    <Text style={[styles.taskName, t.rezolvat && styles.strikeText]}>{t.nume}</Text>
                    <Text style={styles.taskDosage}>Dozaj: {t.dozaj}</Text>
                    <Text style={styles.taskDates}>Start: {t.dataIncepere} | Ultima prescriere: {t.dataPrescriere}</Text>
                    {t.rezolvat && <Text style={styles.taskTime}>Administrat la: {t.ora}</Text>}
                  </View>
                  <View style={[styles.checkbox, t.rezolvat && styles.checkboxDone]}>
                    {t.rezolvat && <Ionicons name="checkmark-outline" size={18} color="#fff" />}
                  </View>
                </TouchableOpacity>
              ))}
            </View>
          )}

          {/* TAB: ISTORIC PENTRU ÎNGRIJITOR */}
          {activeTab === "reports" && (
            <View>
              <View style={styles.sectionHeaderRow}>
                <Text style={styles.sectionTitle}>Istoric Intervenții Pacient</Text>
              </View>
              
              {istoricIngrijitor.map((item) => (
                <View key={item.id} style={styles.historyCard}>
                  <View style={styles.historyIconBg}>
                    <MaterialCommunityIcons name={item.icon} size={24} color="#1a4c78" />
                  </View>
                  <View style={styles.historyInfo}>
                    <Text style={styles.historyDesc}>{item.descriere}</Text>
                    <Text style={styles.historyTime}>Înregistrat: {item.data} la ora {item.ora}</Text>
                  </View>
                  <Ionicons name="checkmark-circle" size={20} color="#38A169" />
                </View>
              ))}
            </View>
          )}

          <View style={{ height: 80 }} />
        </ScrollView>

        {/* BOTTOM TAB BAR ÎNGRIJITOR */}
        <View style={styles.bottomBar}>
          <TouchableOpacity style={styles.tabItem} onPress={() => setActiveTab("home")}>
            <Ionicons name={activeTab === "home" ? "home" : "home-outline"} size={24} color={activeTab === "home" ? "#3e8b9d" : "#A0AEC0"} />
            <Text style={[styles.tabText, activeTab === "home" && styles.tabTextActive]}>Culegere Date</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.tabItem} onPress={() => setActiveTab("reports")}>
            <Ionicons name={activeTab === "reports" ? "document-text" : "document-text-outline"} size={24} color={activeTab === "reports" ? "#3e8b9d" : "#A0AEC0"} />
            <Text style={[styles.tabText, activeTab === "reports" && styles.tabTextActive]}>Istoric</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.tabItem} onPress={handleLogout}>
            <Ionicons name="log-out-outline" size={24} color="#A0AEC0" />
            <Text style={styles.tabText}>Deconectare</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  // ================= ECRAN PACIENT CONECTAT =================
  if (isLoggedIn && rol === "pacient") {
    return (
      <View style={styles.mainContainer}>
        <View style={styles.complexHeader}>
          <View style={styles.headerCircles} />
          <View style={styles.headerContent}>
            <View>
              <Text style={styles.dateText}>Dosar Electronic EHR</Text>
              <Text style={styles.welcomeText}>Salut, Ion!</Text>
              <View style={styles.roleBadge}>
                <Text style={styles.roleBadgeText}>Pacient Monitorizat</Text>
              </View>
            </View>
            <View style={styles.patientAvatarHeader}>
              <Text style={styles.patientAvatarTextHeader}>IP</Text>
            </View>
          </View>
        </View>

        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
          
          {activeTabPacient === "rezumat" && (
            <View>
              <View style={styles.patientCard}>
                <Text style={styles.sectionTitle}>Status Curent Senzori</Text>
                <Text style={styles.patientDetails}>Ultima actualizare: Astăzi, 09:45</Text>
                <View style={styles.divider} />
                
                <View style={styles.sensorGrid}>
                  <View style={styles.sensorBox}>
                    <MaterialCommunityIcons name="heart-pulse" size={30} color="#E53E3E" />
                    <Text style={styles.sensorValue}>76 <Text style={styles.sensorUnit}>bpm</Text></Text>
                    <Text style={styles.sensorLabel}>Puls</Text>
                  </View>
                  <View style={styles.sensorBox}>
                    <MaterialCommunityIcons name="thermometer" size={30} color="#D69E2E" />
                    <Text style={styles.sensorValue}>36.6 <Text style={styles.sensorUnit}>°C</Text></Text>
                    <Text style={styles.sensorLabel}>Temp</Text>
                  </View>
                  <View style={styles.sensorBox}>
                    <Ionicons name="water" size={30} color="#3e8b9d" />
                    <Text style={styles.sensorValue}>125/80</Text>
                    <Text style={styles.sensorLabel}>Tensiune</Text>
                  </View>
                  <View style={styles.sensorBox}>
                    <MaterialCommunityIcons name="gas-cylinder" size={30} color="#38A169" />
                    <Text style={styles.sensorValue}>OK</Text>
                    <Text style={styles.sensorLabel}>Senzor Gaz</Text>
                  </View>
                </View>
              </View>

              <View style={styles.sectionHeaderRow}>
                <Text style={styles.sectionTitle}>Fișa Mea Medicală</Text>
              </View>
              <View style={styles.formCard}>
                <Text style={[styles.inputLabel, {marginBottom: 10}]}>Diagnostice Active:</Text>
                <View style={styles.clinicalBadgeInfo}><Text style={styles.clinicalBadgeTextInfo}>• Hipertensiune Arterială (HTA)</Text></View>
                <View style={[styles.clinicalBadgeInfo, {marginTop: 5}]}><Text style={styles.clinicalBadgeTextInfo}>• Diabet Zaharat Tip 2</Text></View>
                
                <Text style={[styles.inputLabel, {marginTop: 15, marginBottom: 10}]}>Alergii (Atenție):</Text>
                <View style={styles.clinicalBadgeAlert}><Text style={styles.clinicalBadgeTextAlert}>• Penicilină</Text></View>
              </View>
            </View>
          )}

          {activeTabPacient === "recomandari" && (
            <View>
              <View style={styles.sectionHeaderRow}>
                <Text style={styles.sectionTitle}>Recomandări Medic Curant</Text>
              </View>
              {recomandariMedic.map((rec) => (
                <View key={rec.id} style={styles.formCard}>
                  <View style={{flexDirection: 'row', alignItems: 'center', marginBottom: 10}}>
                    <MaterialCommunityIcons name="doctor" size={24} color="#3e8b9d" style={{marginRight: 10}} />
                    <View>
                      <Text style={{color: '#1a4c78', fontWeight: '800', fontSize: 16}}>{rec.titlu}</Text>
                      <Text style={{color: '#718096', fontSize: 12}}>Prescris de {rec.doctor} • {rec.data}</Text>
                    </View>
                  </View>
                  <View style={styles.divider} />
                  <Text style={{color: '#4A5568', fontSize: 14, lineHeight: 22}}>{rec.descriere}</Text>
                </View>
              ))}
            </View>
          )}

          {activeTabPacient === "istoric" && (
            <View>
              <View style={styles.sectionHeaderRow}>
                <Text style={styles.sectionTitle}>Evoluție Puls (Ultimele 7 zile)</Text>
              </View>
              <View style={styles.formCard}>
                <View style={styles.chartContainer}>
                  {graficPuls.map((val, idx) => (
                    <View key={idx} style={styles.barWrapper}>
                      <Text style={styles.barValueText}>{val}</Text>
                      <View style={[styles.bar, { height: val * 1.5, backgroundColor: val > 100 ? '#E53E3E' : '#3e8b9d' }]} />
                      <Text style={styles.barLabel}>Z{idx + 1}</Text>
                    </View>
                  ))}
                </View>
                <Text style={{textAlign: 'center', color: '#718096', fontSize: 12, marginTop: 15}}>Linia roșie indică valori de avertizare (>100 bpm)</Text>
              </View>

              <View style={styles.sectionHeaderRow}>
                <Text style={styles.sectionTitle}>Istoric Alarme & Avertizări</Text>
              </View>
              {alarmeIstoric.map((alarma) => (
                <View key={alarma.id} style={[styles.taskCard, {borderLeftWidth: 4, borderLeftColor: alarma.severitate === 'high' ? '#E53E3E' : '#D69E2E'}]}>
                  <View style={styles.taskInfo}>
                    <Text style={[styles.taskName, {color: alarma.severitate === 'high' ? '#E53E3E' : '#D69E2E'}]}>{alarma.tip}</Text>
                    <Text style={styles.taskDosage}>Valoare înregistrată: <Text style={{fontWeight: 'bold', color: '#1a4c78'}}>{alarma.valoare}</Text></Text>
                    <Text style={styles.taskDates}>Declanșat la: {alarma.data}</Text>
                  </View>
                  <Ionicons name="warning" size={24} color={alarma.severitate === 'high' ? '#E53E3E' : '#D69E2E'} />
                </View>
              ))}
            </View>
          )}
        </ScrollView>

        {/* BOTTOM TAB BAR PACIENT */}
        <View style={styles.bottomBar}>
          <TouchableOpacity style={styles.tabItem} onPress={() => setActiveTabPacient("rezumat")}>
            <Ionicons name={activeTabPacient === "rezumat" ? "heart" : "heart-outline"} size={24} color={activeTabPacient === "rezumat" ? "#3e8b9d" : "#A0AEC0"} />
            <Text style={[styles.tabText, activeTabPacient === "rezumat" && styles.tabTextActive]}>Fișa Mea</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.tabItem} onPress={() => setActiveTabPacient("recomandari")}>
            <Ionicons name={activeTabPacient === "recomandari" ? "reader" : "reader-outline"} size={24} color={activeTabPacient === "recomandari" ? "#3e8b9d" : "#A0AEC0"} />
            <Text style={[styles.tabText, activeTabPacient === "recomandari" && styles.tabTextActive]}>Recomandări</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.tabItem} onPress={() => setActiveTabPacient("istoric")}>
            <Ionicons name={activeTabPacient === "istoric" ? "bar-chart" : "bar-chart-outline"} size={24} color={activeTabPacient === "istoric" ? "#3e8b9d" : "#A0AEC0"} />
            <Text style={[styles.tabText, activeTabPacient === "istoric" && styles.tabTextActive]}>Grafice</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.tabItem} onPress={handleLogout}>
            <Ionicons name="log-out-outline" size={24} color="#A0AEC0" />
            <Text style={styles.tabText}>Ieșire</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  // ================= LOGIN =================
  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === "ios" ? "padding" : "height"}
      style={styles.loginContainer}
    >
      <View style={styles.loginCard}>
        <View style={styles.logoContainer}>
          <Image
            source={require("../../assets/logo.png")}
            style={styles.logoImage}
            resizeMode="contain"
          />
        </View>
        <Text style={styles.headerSubtitle}>Acces Restricționat</Text>

        {rol === "" ? (
          <View style={{ width: "100%", marginTop: 30 }}>
            <TouchableOpacity style={styles.btnPrimary} onPress={() => setRol("pacient")}>
              <Text style={styles.btnPrimaryText}>Autentificare Pacient</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.btnOutline} onPress={() => setRol("ingrijitor")}>
              <Text style={styles.btnOutlineText}>Autentificare Personal</Text>
            </TouchableOpacity>
          </View>
        ) : (
          <View style={{ width: "100%", marginTop: 20 }}>
            <TextInput style={styles.loginInput} placeholder="Nume Utilizator / ID" placeholderTextColor="#aaa" />
            <TextInput style={styles.loginInput} placeholder="Parolă Securizată" placeholderTextColor="#aaa" secureTextEntry />
            <TouchableOpacity style={styles.btnPrimary} onPress={handleLogin}>
              <Text style={styles.btnPrimaryText}>Log In</Text>
            </TouchableOpacity>
            <TouchableOpacity style={{ alignItems: "center", marginTop: 15 }} onPress={() => setRol("")}>
              <Text style={{ color: "#1a4c78", fontWeight: "600" }}>Înapoi</Text>
            </TouchableOpacity>
          </View>
        )}
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  mainContainer: { flex: 1, backgroundColor: "#F4F7FE" },
  complexHeader: {
    backgroundColor: "#3e8b9d",
    paddingTop: Platform.OS === "ios" ? 50 : 40,
    paddingBottom: 40,
    paddingHorizontal: 20,
    borderBottomLeftRadius: 30,
    borderBottomRightRadius: 30,
    position: "relative",
    overflow: "hidden",
  },
  headerCircles: {
    position: "absolute",
    top: -50,
    right: -30,
    width: 200,
    height: 200,
    borderRadius: 100,
    backgroundColor: "rgba(255,255,255,0.08)",
  },
  headerContent: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
  },
  dateText: {
    color: "rgba(255,255,255,0.8)",
    fontSize: 12,
    fontWeight: "700",
    marginBottom: 4,
    textTransform: "uppercase",
    letterSpacing: 1,
  },
  welcomeText: {
    color: "#ffffff",
    fontSize: 24,
    fontWeight: "800",
    marginBottom: 8,
  },
  roleBadge: {
    backgroundColor: "#1a4c78",
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
    alignSelf: "flex-start",
  },
  roleBadgeText: { color: "#fff", fontSize: 11, fontWeight: "bold" },
  notificationBtn: { position: "relative", padding: 5 },
  notificationDot: {
    position: "absolute",
    top: 5,
    right: 6,
    width: 10,
    height: 10,
    backgroundColor: "#E53E3E",
    borderRadius: 5,
    borderWidth: 2,
    borderColor: "#3e8b9d",
  },

  scrollContent: { paddingHorizontal: 20, paddingTop: 15, paddingBottom: 100 },

  patientCard: {
    backgroundColor: "#ffffff",
    borderRadius: 20,
    padding: 20,
    shadowColor: "#1a4c78",
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.08,
    shadowRadius: 20,
    elevation: 5,
    marginBottom: 25,
  },
  patientTopRow: { flexDirection: "row", alignItems: "center" },
  patientAvatar: {
    width: 48,
    height: 48,
    backgroundColor: "rgba(62, 139, 157, 0.15)",
    borderRadius: 24,
    justifyContent: "center",
    alignItems: "center",
  },
  patientAvatarText: { color: "#1a4c78", fontWeight: "800", fontSize: 16 },
  patientInfo: { flex: 1, marginLeft: 15 },
  patientName: { fontSize: 18, fontWeight: "800", color: "#1a4c78" },
  patientDetails: {
    fontSize: 12,
    color: "#718096",
    marginTop: 4,
    fontWeight: "500",
  },
  divider: { height: 1, backgroundColor: "#EDF2F7", marginVertical: 15 },
  clinicalAlertsContainer: { gap: 8 },
  clinicalBadgeAlert: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#FED7D7",
    padding: 10,
    borderRadius: 10,
  },
  clinicalBadgeTextAlert: {
    color: "#C53030",
    fontSize: 13,
    fontWeight: "700",
    marginLeft: 8,
  },
  clinicalBadgeInfo: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "rgba(62, 139, 157, 0.1)",
    padding: 10,
    borderRadius: 10,
  },
  clinicalBadgeTextInfo: {
    color: "#1a4c78",
    fontSize: 13,
    fontWeight: "700",
    marginLeft: 8,
  },

  sectionHeaderRow: { marginBottom: 15, marginTop: 5 },
  sectionTitle: { fontSize: 18, fontWeight: "800", color: "#1a4c78" },

  formCard: {
    backgroundColor: "#ffffff",
    borderRadius: 20,
    padding: 20,
    shadowColor: "#1a4c78",
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.06,
    shadowRadius: 15,
    elevation: 4,
    marginBottom: 25,
  },
  inputBlock: { marginBottom: 15 },
  inputBlockHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 8,
  },
  inputLabel: {
    fontSize: 13,
    fontWeight: "700",
    color: "#1a4c78",
    marginBottom: 5,
  },
  complexInputRow: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#F7FAFC",
    borderWidth: 1,
    borderColor: "#E2E8F0",
    borderRadius: 12,
    paddingHorizontal: 15,
    height: 50,
  },
  iconSpaced: { marginRight: 10 },
  flexInput: {
    flex: 1,
    fontSize: 15,
    color: "#1a4c78",
    fontWeight: "600",
    textAlign: "center",
  },
  slash: { fontSize: 20, color: "#CBD5E0", marginHorizontal: 10 },
  fullInput: { flex: 1, fontSize: 15, color: "#1a4c78", fontWeight: "600" },

  actionButton: {
    backgroundColor: "#3e8b9d",
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    paddingVertical: 14,
    borderRadius: 12,
    marginTop: 10,
  },
  actionButtonText: { color: "#fff", fontSize: 15, fontWeight: "bold" },

  taskCard: {
    flexDirection: "row",
    backgroundColor: "#ffffff",
    borderRadius: 16,
    padding: 15,
    alignItems: "center",
    marginBottom: 12,
    borderWidth: 1,
    borderColor: "#EDF2F7",
  },
  taskCardDone: { backgroundColor: "#F0FFF4", borderColor: "#C6F6D5" },
  taskInfo: { flex: 1 },
  taskName: {
    fontSize: 15,
    fontWeight: "800",
    color: "#1a4c78",
    marginBottom: 4,
  },
  strikeText: { textDecorationLine: "line-through", color: "#A0AEC0" },
  taskDosage: {
    fontSize: 13,
    color: "#4A5568",
    fontWeight: "600",
    marginBottom: 2,
  },
  taskDates: { fontSize: 11, color: "#718096", fontWeight: "500" },
  taskTime: { fontSize: 12, color: "#38A169", fontWeight: "700", marginTop: 6 },
  checkbox: {
    width: 28,
    height: 28,
    borderRadius: 8,
    borderWidth: 2,
    borderColor: "#CBD5E0",
    justifyContent: "center",
    alignItems: "center",
    marginLeft: 15,
  },
  checkboxDone: { backgroundColor: "#3e8b9d", borderColor: "#3e8b9d" },

  bottomBar: {
    flexDirection: "row",
    backgroundColor: "#ffffff",
    paddingVertical: 15,
    paddingHorizontal: 20,
    borderTopLeftRadius: 25,
    borderTopRightRadius: 25,
    shadowColor: "#1a4c78",
    shadowOffset: { width: 0, height: -5 },
    shadowOpacity: 0.08,
    shadowRadius: 15,
    elevation: 10,
    position: "absolute",
    bottom: 0,
    width: "100%",
  },
  tabItem: { flex: 1, alignItems: "center", justifyContent: "center" },
  tabText: { fontSize: 11, fontWeight: "700", color: "#A0AEC0", marginTop: 4 },
  tabTextActive: { color: "#3e8b9d" },

  loginContainer: {
    flex: 1,
    backgroundColor: "#f0f6f7",
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
  },
  loginCard: {
    backgroundColor: "#ffffff",
    width: "100%",
    maxWidth: 400,
    padding: 30,
    borderRadius: 24,
    alignItems: "center",
    shadowColor: "#1a4c78",
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.1,
    shadowRadius: 20,
    elevation: 5,
  },
  logoContainer: {
    width: "100%",
    height: 100,
    marginBottom: 15,
    justifyContent: "center",
    alignItems: "center",
  },
  logoImage: { width: "80%", height: "100%" },
  headerSubtitle: {
    fontSize: 13,
    color: "#3e8b9d",
    fontWeight: "700",
    letterSpacing: 1,
    textTransform: "uppercase",
  },
  btnPrimary: {
    backgroundColor: "#3e8b9d",
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: "center",
    width: "100%",
    marginBottom: 15,
  },
  btnPrimaryText: { color: "#ffffff", fontSize: 16, fontWeight: "700" },
  btnOutline: {
    backgroundColor: "#ffffff",
    borderWidth: 1.5,
    borderColor: "#3e8b9d",
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: "center",
    width: "100%",
  },
  btnOutlineText: { color: "#3e8b9d", fontSize: 16, fontWeight: "700" },
  loginInput: {
    backgroundColor: "#F7F9FC",
    borderWidth: 1,
    borderColor: "#E2E8F0",
    borderRadius: 12,
    padding: 16,
    fontSize: 15,
    marginBottom: 15,
    color: "#1a4c78",
    width: "100%",
  },

  patientAvatarHeader: { width: 44, height: 44, backgroundColor: "#ffffff", borderRadius: 22, justifyContent: "center", alignItems: "center" },
  patientAvatarTextHeader: { color: "#3e8b9d", fontWeight: "900", fontSize: 16 },
  
  sensorGrid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between' },
  sensorBox: { width: '48%', backgroundColor: '#F7FAFC', borderRadius: 12, padding: 15, alignItems: 'center', marginBottom: 15 },
  sensorValue: { fontSize: 18, fontWeight: '900', color: '#1a4c78', marginTop: 5 },
  sensorUnit: { fontSize: 12, color: '#718096', fontWeight: 'normal' },
  sensorLabel: { fontSize: 12, color: '#A0AEC0', fontWeight: 'bold', marginTop: 2, textTransform: 'uppercase' },

  chartContainer: { flexDirection: 'row', justifyContent: 'space-around', alignItems: 'flex-end', height: 180, paddingTop: 20 },
  barWrapper: { alignItems: 'center' },
  barValueText: { fontSize: 10, color: '#1a4c78', fontWeight: 'bold', marginBottom: 5 },
  bar: { width: 16, borderRadius: 8 },
  barLabel: { fontSize: 12, color: '#A0AEC0', fontWeight: 'bold', marginTop: 8 },

  historyCard: { flexDirection: "row", backgroundColor: "#ffffff", borderRadius: 16, padding: 15, alignItems: "center", marginBottom: 12, borderWidth: 1, borderColor: "#EDF2F7" },
  historyIconBg: { width: 44, height: 44, borderRadius: 12, backgroundColor: "#F4F7FE", justifyContent: "center", alignItems: "center", marginRight: 15 },
  historyInfo: { flex: 1 },
  historyDesc: { fontSize: 15, fontWeight: "700", color: "#1a4c78", marginBottom: 4 },
  historyTime: { fontSize: 12, color: "#718096", fontWeight: "500" },

  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'center', alignItems: 'center' },
  modalContainer: { width: '90%', backgroundColor: '#fff', borderRadius: 24, padding: 20, shadowColor: "#000", shadowOffset: { width: 0, height: 10 }, shadowOpacity: 0.2, shadowRadius: 20, elevation: 10 },
  modalHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 },
  modalTitle: { fontSize: 20, fontWeight: '800', color: '#1a4c78' },
  notifItem: { flexDirection: 'row', padding: 15, backgroundColor: '#F4F7FE', borderRadius: 16, marginBottom: 10 },
  notifItemCritic: { backgroundColor: '#FED7D7', borderWidth: 1, borderColor: '#FEB2B2' },
  notifIconBox: { marginRight: 15, justifyContent: 'center' },
  notifContent: { flex: 1 },
  notifTitle: { fontSize: 15, fontWeight: '800', color: '#1a4c78', marginBottom: 4 },
  notifMessage: { fontSize: 13, color: '#4A5568', lineHeight: 18 },
  notifTime: { fontSize: 11, color: '#A0AEC0', fontWeight: '600', marginTop: 8 }
});