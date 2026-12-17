import React from 'react';
import { View, Text } from 'react-native';
import { useApp } from './store';

// The content manager (Learning lessons + Articles with pictures) is a website tool: it needs a big screen, drag and drop and the browser's picture tools.
export default function ContentManager() {
  const { th } = useApp();
  return (
    <View style={{ padding: 20, gap: 8 }}>
      <Text style={{ color: th.text, fontSize: 17, fontWeight: '800' }}>Content is managed on the website</Text>
      <Text style={{ color: th.dim, fontSize: 14, lineHeight: 21 }}>Open the PoiReader website in a browser on your computer, log in with your admin email, and open Admin panel, then Content. There you write lessons and articles and upload their pictures.</Text>
    </View>
  );
}
