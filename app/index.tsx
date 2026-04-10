import React, { useEffect, useState } from "react";
// Importação de componentes nativos para layout e lista
import {
  ActivityIndicator,
  Alert,
  FlatList,
  StyleSheet,
  View,
} from "react-native";
// Importação da UI (React Native Paper) para uma interface intuitiva [cite: 41, 49]
import { Appbar, Badge, Card, FAB, Searchbar, Text } from "react-native-paper";
// Navegação do Expo Router [cite: 47, 52]
import { Link } from "expo-router";
// Importação do cliente configurado com .env e TypeScript
import { supabase } from "@/src/services/supabase.js";

// Define a estrutura de um Ativo para garantir que o TypeScript valide os dados
export type Ativo = {
  id: string;
  nome: string;
  setor: string;
  patrimonio: string;
  status: "Operacional" | "Manutenção";
  created_at: string;
};

export default function HomeScreen() {
  // ESTADOS: Controlam os dados, o carregamento e a barra de busca
  const [ativos, setAtivos] = useState<Ativo[]>([]); // Lista de equipamentos tipada
  const [loading, setLoading] = useState<boolean>(true); // Status de carregamento
  const [search, setSearch] = useState<string>(""); // Texto da busca

  /**
   * FUNÇÃO: fetchAtivos
   * Objetivo: Buscar dados no Supabase para centralizar as informações [cite: 10, 37]
   */
  async function fetchAtivos() {
    try {
      setLoading(true);
      // Realiza a consulta na tabela 'ativos' criada no Supabase
      const { data, error } = await supabase
        .from("ativos")
        .select("*")
        .order("created_at", { ascending: false });

      if (error) throw error;

      // Atualiza o estado com os dados recebidos (ou lista vazia)
      setAtivos(data || []);
    } catch (error: any) {
      // Feedback visual em caso de erro [cite: 39, 76]
      Alert.alert(
        "Erro de Conexão",
        "Não foi possível carregar os ativos do banco de dados.",
      );
      console.error(error.message);
    } finally {
      setLoading(false);
    }
  }

  // Hook que dispara a busca assim que o app inicia [cite: 53]
  useEffect(() => {
    fetchAtivos();
  }, []);

  return (
    <View style={styles.container}>
      {/* CABEÇALHO: Identificação clara do App [cite: 34] */}
      <Appbar.Header style={styles.header}>
        <Appbar.Content
          title="Gestão de Ativos - WK"
          titleStyle={styles.headerTitle}
        />
        <Appbar.Action icon="sync" onPress={fetchAtivos} color="#fff" />
      </Appbar.Header>

      <View style={styles.content}>
        {/* BUSCA: Facilita identificar rapidamente as informações  */}
        <Searchbar
          placeholder="Buscar por nome ou patrimônio"
          onChangeText={setSearch}
          value={search}
          style={styles.searchBar}
        />

        {/* FEEDBACK: Mostra carregamento enquanto os dados não chegam [cite: 76] */}
        {loading ? (
          <ActivityIndicator
            size="large"
            color="#001E62"
            style={{ marginTop: 50 }}
          />
        ) : (
          <FlatList
            // Filtra a lista em tempo real conforme o usuário digita
            data={ativos.filter(
              (item) =>
                item.nome.toLowerCase().includes(search.toLowerCase()) ||
                item.patrimonio.includes(search),
            )}
            keyExtractor={(item) => item.id}
            renderItem={({ item }) => (
              /* CARD: Organiza as informações do ativo de forma clara [cite: 9, 21] */
              <Card style={styles.card}>
                <Card.Content>
                  <View style={styles.cardHeader}>
                    <Text variant="titleMedium" style={styles.bold}>
                      {item.nome}
                    </Text>
                    {/* BADGE: Status visual para rápida tomada de decisão  */}
                    <Badge
                      style={{
                        backgroundColor:
                          item.status === "Operacional" ? "#4CAF50" : "#F44336",
                      }}
                    >
                      {item.status}
                    </Badge>
                  </View>
                  <Text variant="bodySmall">Setor: {item.setor}</Text>
                  <Text variant="bodySmall">Patrimônio: {item.patrimonio}</Text>
                </Card.Content>
              </Card>
            )}
            // Caso a lista esteja vazia
            ListEmptyComponent={
              <Text style={styles.empty}>Nenhum equipamento encontrado.</Text>
            }
          />
        )}
      </View>

      {/* FAB: Botão de ação principal para cadastrar novos itens [cite: 38, 55] */}
      <Link href="/explore" asChild>
        <FAB icon="plus" label="Novo Ativo" style={styles.fab} color="#fff" />
      </Link>
    </View>
  );
}

// ESTILIZAÇÃO: Interface responsiva e com baixo consumo de recursos [cite: 41, 44]
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F5F5F5",
  },
  header: {
    backgroundColor: "#001E62", // Azul Marinha SENAI/Industrial
  },
  headerTitle: {
    color: "#fff",
    fontWeight: "bold",
  },
  content: {
    flex: 1,
    padding: 16,
  },
  searchBar: {
    marginBottom: 16,
    backgroundColor: "#fff",
  },
  card: {
    marginBottom: 12,
    backgroundColor: "#fff",
    elevation: 2,
  },
  cardHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 8,
  },
  bold: {
    fontWeight: "bold",
  },
  empty: {
    textAlign: "center",
    marginTop: 20,
    color: "#666",
  },
  fab: {
    position: "absolute",
    margin: 16,
    right: 0,
    bottom: 0,
    backgroundColor: "#001E62",
  },
});
