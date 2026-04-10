import { supabase } from "@/src/services/supabase.js"; // Conexão via .env
import * as ImagePicker from "expo-image-picker"; // Biblioteca para câmara
import * as Location from "expo-location"; // Biblioteca para GPS
import { useRouter } from "expo-router";
import React, { useState } from "react";
import { Alert, Image, ScrollView, StyleSheet, View } from "react-native";
import {
    Appbar,
    Button,
    Surface,
    Text,
    TextInput
} from "react-native-paper";

export default function ExploreScreen() {
  const router = useRouter();

  // ESTADOS PARA ARMAZENAR DADOS DO NOVO ATIVO
  const [nome, setNome] = useState("");
  const [setor, setSetor] = useState("");
  const [patrimonio, setPatrimonio] = useState("");
  const [image, setImage] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  // FUNÇÃO PARA CAPTURAR FOTO (Etapa 5 do projeto)
  const tirarFoto = async () => {
    const { status } = await ImagePicker.requestCameraPermissionsAsync();
    if (status !== "granted") {
      Alert.alert(
        "Permissão Negada",
        "Precisamos de acesso à câmara para registar o ativo.",
      );
      return;
    }

    let result = await ImagePicker.launchCameraAsync({
      allowsEditing: true,
      aspect: [4, 3],
      quality: 0.5,
    });

    if (!result.canceled) {
      setImage(result.assets[0].uri);
    }
  };

  // FUNÇÃO PARA GUARDAR NO SUPABASE (Etapa 6 e 7) [cite: 56, 57]
  const salvarAtivo = async () => {
    if (!nome || !setor || !patrimonio) {
      Alert.alert("Erro", "Por favor, preencha todos os campos obrigatórios.");
      return;
    }

    setLoading(true);

    try {
      // 1. Obter localização atual para o mapa
      let { status } = await Location.requestForegroundPermissionsAsync();
      let location = null;

      if (status === "granted") {
        location = await Location.getCurrentPositionAsync({});
      }

      // 2. Inserir dados no Supabase
      const { error } = await supabase.from("ativos").insert([
        {
          nome,
          setor,
          patrimonio,
          status: "Operacional",
          latitude: location?.coords.latitude || null,
          longitude: location?.coords.longitude || null,
          foto_url: image || null, // Caminho local ou upload para Storage
        },
      ]);

      if (error) throw error;

      Alert.alert(
        "Sucesso",
        "Equipamento registado com sucesso no sistema centralizado.",
      );
      router.replace("/"); // Volta para a lista principal [cite: 34]
    } catch (err: any) {
      Alert.alert("Erro ao guardar", err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      {/* CABEÇALHO COM OPÇÃO DE VOLTAR */}
      <Appbar.Header style={styles.header}>
        <Appbar.BackAction onPress={() => router.back()} color="#fff" />
        <Appbar.Content title="Registar Novo Ativo" titleStyle={styles.white} />
      </Appbar.Header>

      <ScrollView contentContainerStyle={styles.scroll}>
        <Surface style={styles.formCard} elevation={1}>
          <Text variant="titleMedium" style={styles.instruction}>
            Preencha os dados do equipamento abaixo:
          </Text>

          <TextInput
            label="Nome do Ativo (Ex: Multímetro)"
            value={nome}
            onChangeText={setNome}
            mode="outlined"
            style={styles.input}
          />
          <TextInput
            label="Setor (Ex: Laboratório 01)"
            value={setor}
            onChangeText={setSetor}
            mode="outlined"
            style={styles.input}
          />
          <TextInput
            label="Número de Património"
            value={patrimonio}
            onChangeText={setPatrimonio}
            mode="outlined"
            style={styles.input}
            keyboardType="numeric"
          />

          {/* ÁREA DA FOTO */}
          <Button
            icon="camera"
            mode="contained-tonal"
            onPress={tirarFoto}
            style={styles.button}
          >
            Capturar Foto do Ativo
          </Button>

          {image && (
            <View style={styles.imageContainer}>
              <Image source={{ uri: image }} style={styles.preview} />
              <Button onPress={() => setImage(null)} color="red">
                Remover Foto
              </Button>
            </View>
          )}

          {/* BOTÃO FINALIZAR */}
          <Button
            mode="contained"
            onPress={salvarAtivo}
            loading={loading}
            disabled={loading}
            style={styles.saveButton}
          >
            {loading ? "A guardar..." : "Confirmar Registo"}
          </Button>
        </Surface>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#f5f5f5" },
  header: { backgroundColor: "#001E62" },
  white: { color: "#fff", fontWeight: "bold" },
  scroll: { padding: 16 },
  formCard: { padding: 20, borderRadius: 8, backgroundColor: "#fff" },
  instruction: { marginBottom: 20, color: "#444" },
  input: { marginBottom: 15 },
  button: { marginVertical: 10 },
  saveButton: { marginTop: 20, paddingVertical: 5, backgroundColor: "#001E62" },
  imageContainer: { alignItems: "center", marginVertical: 15 },
  preview: { width: "100%", height: 200, borderRadius: 8, marginBottom: 5 },
});
