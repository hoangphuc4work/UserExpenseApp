import { createNativeStackNavigator } from "@react-navigation/native-stack";
import AddExpenseScreen from "../screens/AddExpenseScreen";
import ExpenseListScreen from "../screens/ExpenseListScreen";
import ProjectsScreen from "../screens/ProjectsScreen";

const Stack = createNativeStackNavigator();

export default function AppNavigator() {
  return (
    <Stack.Navigator initialRouteName="Projects">
      <Stack.Screen
        name="Projects"
        component={ProjectsScreen}
        options={{ title: "Available Projects" }}
      />
      <Stack.Screen
        name="ExpenseList"
        component={ExpenseListScreen}
        options={{ title: "Project Expenses" }}
      />
      <Stack.Screen
        name="AddExpense"
        component={AddExpenseScreen}
        options={({ route }) => ({
          title: route.params?.expenseToEdit ? "Edit Expense" : "Add Expense",
        })}
      />
    </Stack.Navigator>
  );
}
