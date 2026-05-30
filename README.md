# 📘 COMPTA — Logiciel de Comptabilité Mobile (Expo Snack)

Application de comptabilité moderne pour mobile, convertie de Python/Tkinter vers React Native (Expo).

## Structure des fichiers

```
compta-app/
├── App.js                          ← Point d'entrée (à importer dans Snack)
├── package.json                    ← Dépendances Snack
├── src/
│   ├── store/
│   │   └── store.js               ← État global (Context + Reducer)
│   ├── utils/
│   │   ├── database.js            ← SQLite (expo-sqlite)
│   │   ├── formatters.js          ← Formatage montants, dates, nombres en lettres
│   │   └── theme.js               ← Tokens de design (couleurs, espacements)
│   ├── components/
│   │   ├── components.js          ← Composants UI réutilisables
│   │   ├── Header.js              ← Navigation mois/année
│   │   ├── BalanceBar.js          ← Soldes initiaux + statistiques
│   │   ├── LedgerTable.js         ← Tableau des écritures
│   │   ├── EntryForm.js           ← Formulaire ajout d'écriture
│   │   └── EditModal.js           ← Modal modification d'écriture
│   └── screens/
│       ├── LedgerScreen.js        ← Écran principal
│       └── ExportScreen.js        ← Récapitulatif + export
```

## 🚀 Déploiement sur Expo Snack

### Méthode 1 : Import depuis GitHub (recommandée)

1. Déposez tous les fichiers sur GitHub dans un repo public
2. Ouvrez [https://snack.expo.dev](https://snack.expo.dev)
3. Cliquez sur **⚙ Settings** → **Import from GitHub**
4. Collez l'URL de votre repo GitHub
5. Snack importera automatiquement tous les fichiers

### Méthode 2 : Copie manuelle dans Snack

1. Ouvrez [https://snack.expo.dev](https://snack.expo.dev)
2. Dans le panneau de fichiers (gauche), créez la structure ci-dessus
3. Copiez chaque fichier `.js` dans le fichier correspondant
4. Copiez le contenu de `package.json` dans l'onglet **Dependencies** de Snack

### Dépendances requises (Snack les installe automatiquement via package.json)

```json
{
  "expo-sqlite": "~14.0.6",
  "react-native-safe-area-context": "4.10.5",
  "react-native-screens": "~3.31.1"
}
```

## ✨ Fonctionnalités

### 📊 Comptabilité complète
- ✅ Recettes et Dépenses avec ventilation Caisse / Banque / Partagé
- ✅ Soldes initiaux par mois (avec report automatique du mois précédent)
- ✅ Tableau de bord avec colonnes : Date, N° Pièce, Libellé, Réf., Montant, Solde, Caisse, Banque
- ✅ Calcul en temps réel des soldes cumulés
- ✅ Sélecteur de mois/année (1960–2100)
- ✅ Recherche dans les libellés, numéros, références

### 💬 Nombres en lettres
- ✅ Tout montant peut être affiché en toutes lettres en français
- ✅ Appuyez sur une ligne puis "🔤 En lettres"
- ✅ Les stats (Récapitulatif) affichent également les montants en lettres

### 📤 Exports
- ✅ Export HTML (s'ouvre dans Word ou navigateur)
- ✅ Export CSV compatible Excel / LibreOffice / Google Sheets
- ✅ Export PDF (via navigateur : Imprimer → Enregistrer en PDF)

### 🎨 Interface
- Thème sombre moderne (noir profond + indigo électrique + or)
- Typographie mono pour les montants
- FAB (+) pour ajouter une écriture rapidement
- Sélection d'une ligne → actions (Modifier / Supprimer / En lettres)
- Modal de confirmation avant suppression

## 🔧 Personnalisation

Modifiez `src/utils/theme.js` pour changer les couleurs :

```js
export const colors = {
  bg: '#0f0f14',          // Fond principal
  accent: '#6c63ff',      // Couleur accent (indigo)
  accentGold: '#f5c842',  // Or (boutons secondaires)
  recette: '#4ade80',     // Vert (recettes)
  depense: '#f87171',     // Rouge (dépenses)
  // ...
};
```

## 📱 Compatibility

| Plateforme | Support |
|------------|---------|
| Android    | ✅ Complet |
| iOS        | ✅ Complet |
| Web (Snack)| ⚠️ SQLite limité en Web |

> **Note**: expo-sqlite fonctionne nativement sur Android/iOS. Pour le web, Snack peut utiliser une émulation en mémoire. Pour une persistance web, remplacez expo-sqlite par AsyncStorage ou un backend API.

## 🏗 Architecture

- **État global** : React Context + useReducer (pas de Redux)
- **Base de données** : expo-sqlite (SQLite natif)
- **Navigation** : Aucune (écran unique avec modals)
- **Styles** : StyleSheet React Native (pas de Tailwind)

## 📝 Données stockées

La DB SQLite contient 2 tables :
- `entries` : toutes les écritures comptables
- `meta` : soldes initiaux par mois (`initial_caisse_YYYY_MM`, `initial_banque_YYYY_MM`)
