module.exports = {
  root: true,
  extends: '@react-native',
  rules: {
    // React Navigation (`tabBarIcon`) and React Native Paper (`List.Item` left/right,
    // `TextInput` left/right) lean heavily on render props that return JSX. That's
    // an intentional, idiomatic pattern in this codebase — not an unstable component
    // definition — so we allow components to be created inline as prop values.
    'react/no-unstable-nested-components': ['warn', { allowAsProps: true }],
  },
};
