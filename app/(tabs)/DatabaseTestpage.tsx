import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  Button,
  FlatList,
  StyleSheet,
  SafeAreaView,
  TextInput,
} from "react-native";
import { database } from "../../db";
import Project from "../../db/models/Project";
import Task from "../../db/models/Task";
import withObservables from "@nozbe/with-observables";
import { Q } from "@nozbe/watermelondb";

// --- Individual Project Component ---
const ProjectItem = withObservables(
  ["project"],
  ({ project }: { project: Project }) => ({
    tasks: project.tasks.observe(),
  })
)(({ project, tasks }: { project: Project; tasks: Task[] }) => {
  const [taskName, setTaskName] = useState("");
  console.log(
    `[ProjectItem] Rendering for: ${project.name} with ${tasks.length} tasks`
  );

  const handleAddTask = async () => {
    console.log(
      `[handleAddTask] Attempting to add task "${taskName}" to project "${project.name}"`
    );
    if (!taskName.trim()) {
      console.log("[handleAddTask] Task name is empty, aborting.");
      return;
    }
    try {
      console.log("[handleAddTask] database object:", database);
      console.log("[handleAddTask] typeof database:", typeof database);
      console.log("[handleAddTask] database.write:", database.write);
      if (!database.write) {
        console.error("[handleAddTask] ERROR: database.write is undefined!");
        return;
      }
      await database.write(async () => {
        console.log("[handleAddTask] Inside database.write for adding task");
        const tasksCollection = database.collections.get<Task>("tasks");
        await tasksCollection.create((task) => {
          task.name = taskName.trim();
          task.project.set(project);
        });
        console.log("[handleAddTask] Task created successfully in DB");
      });
      setTaskName(""); // Clear input
      console.log("[handleAddTask] Task added and input cleared.");
    } catch (error) {
      console.error("!!! [handleAddTask] FAILED TO ADD TASK:", error);
    }
  };

  return (
    <View style={styles.projectItem}>
      <Text style={styles.projectName}>{project.name}</Text>
      <View style={styles.taskList}>
        {tasks.map((task) => (
          <Text key={task.id} style={styles.taskItem}>
            - {task.name}
          </Text>
        ))}
      </View>
      <View style={styles.inputContainer}>
        <TextInput
          style={styles.input}
          placeholder="New task name..."
          value={taskName}
          onChangeText={setTaskName}
        />
        <Button title="Add Task" onPress={handleAddTask} />
      </View>
    </View>
  );
});

// --- Main Page Component ---
const DatabaseTestPage = () => {
  const [projects, setProjects] = useState<Project[]>([]);
  const [projectName, setProjectName] = useState("");

  // Debug: Log the database object and its keys on mount
  useEffect(() => {
    console.log("[DatabaseTestPage] database object at mount:", database);
    console.log("[DatabaseTestPage] typeof database:", typeof database);
    console.log("[DatabaseTestPage] database.write:", database.write);
    console.log("[DatabaseTestPage] database keys:", Object.keys(database));
  }, []);

  // Subscribe to project changes when the component mounts
  useEffect(() => {
    console.log("[useEffect] Setting up database subscription...");
    const projectsCollection = database.collections.get<Project>("projects");
    const subscription = projectsCollection
      .query()
      .observe()
      .subscribe((updatedProjects) => {
        console.log(
          `[useEffect] Database updated! Received ${updatedProjects.length} projects.`
        );
        setProjects(updatedProjects);
      });

    // Clean up subscription on unmount
    return () => {
      console.log("[useEffect] Cleaning up database subscription.");
      subscription.unsubscribe();
    };
  }, []);

  const handleAddProject = async () => {
    console.log("[handleAddProject] Button pressed.");
    if (!projectName.trim()) {
      console.log("[handleAddProject] Project name is empty, aborting.");
      return;
    }
    console.log(
      `[handleAddProject] Attempting to add project: "${projectName.trim()}"`
    );
    try {
      console.log("[handleAddProject] database object:", database);
      console.log("[handleAddProject] typeof database:", typeof database);
      console.log("[handleAddProject] database.write:", database.write);
      if (!database.write) {
        console.error("[handleAddProject] ERROR: database.write is undefined!");
        return;
      }
      await database.write(async () => {
        console.log(
          "[handleAddProject] Inside database.write for adding project"
        );
        const projectsCollection =
          database.collections.get<Project>("projects");
        await projectsCollection.create((project) => {
          project.name = projectName.trim();
        });
        console.log("[handleAddProject] Project created successfully in DB");
      });
      setProjectName(""); // Clear input
      console.log("[handleAddProject] Project added and input cleared.");
    } catch (error) {
      console.error("!!! [handleAddProject] FAILED TO ADD PROJECT:", error);
    }
  };

  const handleClearDatabase = async () => {
    console.log("[handleClearDatabase] Button pressed.");
    try {
      console.log("[handleClearDatabase] database object:", database);
      console.log("[handleClearDatabase] typeof database:", typeof database);
      console.log("[handleClearDatabase] database.write:", database.write);
      if (!database.write) {
        console.error(
          "[handleClearDatabase] ERROR: database.write is undefined!"
        );
        return;
      }
      await database.write(async () => {
        console.log(
          "[handleClearDatabase] Inside database.write for clearing database"
        );
        await database.unsafeResetDatabase();
        console.log("[handleClearDatabase] Database cleared successfully.");
      });
    } catch (error) {
      console.error(
        "!!! [handleClearDatabase] FAILED TO CLEAR DATABASE:",
        error
      );
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <Text style={styles.title}>WatermelonDB Test</Text>
      <View style={styles.inputContainer}>
        <TextInput
          style={styles.input}
          placeholder="New project name..."
          value={projectName}
          onChangeText={setProjectName}
        />
        <Button title="Add Project" onPress={handleAddProject} />
      </View>
      <Button
        title="Clear Entire Database"
        color="red"
        onPress={handleClearDatabase}
      />

      <FlatList
        data={projects}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => <ProjectItem project={item} />}
        ListHeaderComponent={() => (
          <Text style={styles.listHeader}>Projects:</Text>
        )}
      />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16, backgroundColor: "#f5f5f5" },
  title: {
    fontSize: 24,
    fontWeight: "bold",
    marginBottom: 16,
    textAlign: "center",
  },
  inputContainer: {
    flexDirection: "row",
    marginBottom: 12,
    alignItems: "center",
  },
  input: {
    flex: 1,
    borderColor: "#ccc",
    borderWidth: 1,
    borderRadius: 4,
    padding: 8,
    marginRight: 8,
    backgroundColor: "white",
  },
  listHeader: {
    fontSize: 20,
    fontWeight: "600",
    marginTop: 16,
    marginBottom: 8,
  },
  projectItem: {
    backgroundColor: "white",
    padding: 16,
    borderRadius: 8,
    marginBottom: 12,
    elevation: 2,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.2,
    shadowRadius: 1.41,
  },
  projectName: { fontSize: 18, fontWeight: "bold" },
  taskList: { marginTop: 8, paddingLeft: 16 },
  taskItem: { fontSize: 16, color: "#333" },
});

export default DatabaseTestPage;
