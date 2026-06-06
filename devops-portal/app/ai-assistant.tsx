import { Feather } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import React, { useRef, useState } from 'react';
import {
  FlatList,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useColors } from '@/hooks/useColors';

interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: string;
}

const INITIAL_MESSAGES: Message[] = [
  {
    id: '0',
    role: 'assistant',
    content: "Hello! I'm your DevOps AI assistant. I can help you with:\n\n• Generating Dockerfiles and docker-compose configs\n• Writing CI/CD pipeline YAML\n• Explaining Linux commands\n• Kubernetes manifests\n• AWS architecture\n• Debugging deployment issues\n\nWhat do you need help with?",
    timestamp: 'now',
  },
];

const AI_RESPONSES: { keywords: string[]; response: string }[] = [
  {
    keywords: ['dockerfile', 'docker file', 'containerize', 'docker'],
    response: "Here's a production-ready Dockerfile for a Node.js app:\n\n```dockerfile\nFROM node:20-alpine AS builder\nWORKDIR /app\nCOPY package*.json ./\nRUN npm ci --only=production\nCOPY . .\nRUN npm run build\n\nFROM node:20-alpine\nWORKDIR /app\nENV NODE_ENV=production\nCOPY --from=builder /app/dist ./dist\nCOPY --from=builder /app/node_modules ./node_modules\nEXPOSE 3000\nUSER node\nCMD [\"node\", \"dist/index.js\"]\n```\n\n✓ Multi-stage build for smaller image\n✓ Non-root user for security\n✓ Only production deps in final image",
  },
  {
    keywords: ['ci/cd', 'github actions', 'pipeline', 'workflow'],
    response: "Here's a complete GitHub Actions CI/CD pipeline:\n\n```yaml\nname: CI/CD Pipeline\non:\n  push:\n    branches: [main]\n  pull_request:\n    branches: [main]\n\njobs:\n  test:\n    runs-on: ubuntu-latest\n    steps:\n      - uses: actions/checkout@v4\n      - uses: actions/setup-node@v4\n        with:\n          node-version: '20'\n      - run: npm ci\n      - run: npm test\n      - run: npm run lint\n\n  deploy:\n    needs: test\n    runs-on: ubuntu-latest\n    if: github.ref == 'refs/heads/main'\n    steps:\n      - name: Deploy to production\n        run: echo \"Deploy here\"\n```",
  },
  {
    keywords: ['kubernetes', 'k8s', 'pod', 'deployment', 'kubectl'],
    response: "Here's a Kubernetes Deployment with best practices:\n\n```yaml\napiVersion: apps/v1\nkind: Deployment\nmetadata:\n  name: my-app\n  namespace: production\nspec:\n  replicas: 3\n  strategy:\n    type: RollingUpdate\n  selector:\n    matchLabels:\n      app: my-app\n  template:\n    spec:\n      containers:\n      - name: my-app\n        image: my-app:latest\n        ports:\n        - containerPort: 3000\n        resources:\n          requests:\n            memory: \"64Mi\"\n            cpu: \"250m\"\n          limits:\n            memory: \"128Mi\"\n            cpu: \"500m\"\n        readinessProbe:\n          httpGet:\n            path: /health\n            port: 3000\n```",
  },
  {
    keywords: ['linux', 'command', 'bash', 'shell', 'terminal'],
    response: "Essential Linux commands for DevOps:\n\n```bash\n# File operations\nls -la          # list files with details\nfind / -name file.txt  # find files\nchmod 755 script.sh    # set permissions\n\n# Process management\nps aux          # list all processes\nkill -9 PID     # force kill process\ntop / htop      # monitor resources\n\n# Network\ncurl -X POST url -d '{}'\nnetstat -tulpn  # show listening ports\nss -tulpn       # modern netstat\n\n# Logs\ntail -f /var/log/app.log\njournalctl -u service-name\n\n# Disk\ndf -h           # disk usage\ndu -sh dir/     # directory size\n```",
  },
  {
    keywords: ['aws', 'cloud', 'ec2', 's3', 'lambda'],
    response: "AWS key services for DevOps:\n\n**Compute**\n• EC2 — virtual machines\n• ECS/EKS — container orchestration\n• Lambda — serverless functions\n\n**Storage**\n• S3 — object storage (static assets, backups)\n• EBS — block storage for EC2\n• RDS — managed databases\n\n**Networking**\n• VPC — private network\n• ALB — load balancer\n• Route 53 — DNS\n• CloudFront — CDN\n\n**DevOps Tools**\n• CodePipeline — CI/CD\n• CloudWatch — monitoring & logs\n• ECR — container registry\n• IAM — access management\n\nStart with: EC2 + RDS + S3 + CloudWatch for a production setup.",
  },
  {
    keywords: ['error', 'fix', 'debug', 'crash', 'fail', 'problem'],
    response: "Common deployment debugging steps:\n\n**1. Check logs first**\n```bash\ndocker logs container-name\njournalctl -u service -n 100\nkubectl logs pod-name -n namespace\n```\n\n**2. Common issues**\n• OOMKilled → increase memory limits\n• CrashLoopBackOff → check container startup command\n• ImagePullBackOff → check image name/registry credentials\n• 502/503 → health check failing or wrong port\n\n**3. Debug inside container**\n```bash\ndocker exec -it container-name sh\nkubectl exec -it pod-name -- bash\n```\n\n**4. Check resource limits**\n```bash\nkubectl describe pod pod-name\ndocker stats\n```\n\nShare the specific error and I can give more targeted help!",
  },
];

function getAIResponse(userMsg: string): string {
  const lower = userMsg.toLowerCase();
  for (const entry of AI_RESPONSES) {
    if (entry.keywords.some(k => lower.includes(k))) {
      return entry.response;
    }
  }
  return `I can help with that! For "${userMsg}", here are some starting points:\n\n• Start with the official documentation for the specific technology\n• Check logs: \`tail -f /var/log/app.log\` or \`docker logs container-name\`\n• Use \`--help\` flag on any CLI tool for quick reference\n• Search GitHub Issues for similar problems\n\nTry asking me more specifically about:\n• Dockerfiles or docker-compose\n• CI/CD pipeline YAML\n• Linux commands\n• Kubernetes manifests\n• AWS services`;
}

export default function AIAssistantScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const [messages, setMessages] = useState<Message[]>(INITIAL_MESSAGES);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const listRef = useRef<FlatList>(null);
  const webPaddingTop = Platform.OS === 'web' ? 67 : 0;

  async function sendMessage() {
    if (!input.trim() || isTyping) return;
    const userMsg: Message = {
      id: Date.now().toString(),
      role: 'user',
      content: input.trim(),
      timestamp: 'just now',
    };
    setMessages(prev => [...prev, userMsg]);
    const userInput = input.trim();
    setInput('');
    setIsTyping(true);
    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setTimeout(() => {
      listRef.current?.scrollToEnd({ animated: true });
    }, 50);

    setTimeout(() => {
      const response = getAIResponse(userInput);
      const aiMsg: Message = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: response,
        timestamp: 'just now',
      };
      setMessages(prev => [...prev, aiMsg]);
      setIsTyping(false);
      setTimeout(() => listRef.current?.scrollToEnd({ animated: true }), 100);
    }, 800 + Math.random() * 600);
  }

  const SUGGESTIONS = ['Generate a Dockerfile', 'GitHub Actions pipeline', 'Fix CrashLoopBackOff', 'AWS setup guide', 'Kubernetes deployment YAML'];

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <LinearGradient colors={['#FF990012', '#0D1117']} locations={[0, 0.3]} style={[StyleSheet.absoluteFill, { height: 200 }]} />

      {/* Header */}
      <View style={[styles.header, { paddingTop: insets.top + webPaddingTop + 10, paddingHorizontal: 16, paddingBottom: 10 }]}>
        <Pressable onPress={() => router.back()} style={styles.backBtn}>
          <Feather name="arrow-left" size={20} color={colors.foreground} />
        </Pressable>
        <View style={styles.headerCenter}>
          <View style={[styles.aiAvatar, { backgroundColor: colors.primary }]}>
            <Feather name="cpu" size={14} color="#0D1117" />
          </View>
          <View>
            <Text style={[styles.headerTitle, { color: colors.foreground }]}>DevOps AI</Text>
            <Text style={[styles.headerSub, { color: isTyping ? colors.primary : colors.success }]}>
              {isTyping ? 'Thinking...' : '● Online'}
            </Text>
          </View>
        </View>
        <View style={{ width: 36 }} />
      </View>

      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined} keyboardVerticalOffset={0}>
        <FlatList
          ref={listRef}
          data={messages}
          keyExtractor={m => m.id}
          contentContainerStyle={{ padding: 16, gap: 12 }}
          showsVerticalScrollIndicator={false}
          ListFooterComponent={
            isTyping ? (
              <View style={[styles.bubble, styles.aiBubble, { backgroundColor: colors.card, borderColor: colors.glassBorder }]}>
                <Text style={{ color: colors.primary }}>Generating response...</Text>
              </View>
            ) : null
          }
          renderItem={({ item: m }) => (
            <View style={[styles.msgRow, m.role === 'user' ? styles.userRow : styles.aiRow]}>
              {m.role === 'assistant' && (
                <View style={[styles.aiAvatar, { backgroundColor: colors.primary }]}>
                  <Feather name="cpu" size={12} color="#0D1117" />
                </View>
              )}
              <View style={[styles.bubble, m.role === 'user' ? [styles.userBubble, { backgroundColor: colors.primary }] : [styles.aiBubble, { backgroundColor: colors.card, borderColor: colors.glassBorder }]]}>
                <Text style={[styles.msgText, { color: m.role === 'user' ? '#0D1117' : colors.foreground }]} selectable>
                  {m.content}
                </Text>
              </View>
            </View>
          )}
        />

        {/* Suggestions */}
        {messages.length < 3 && (
          <View>
            <Text style={[styles.suggestLabel, { color: colors.mutedForeground }]}>Try asking:</Text>
            <FlatList
              data={SUGGESTIONS}
              horizontal
              showsHorizontalScrollIndicator={false}
              keyExtractor={s => s}
              contentContainerStyle={{ paddingHorizontal: 16, gap: 8 }}
              renderItem={({ item }) => (
                <Pressable onPress={() => setInput(item)} style={[styles.suggestion, { backgroundColor: colors.secondary, borderColor: colors.border }]}>
                  <Text style={[styles.suggestionText, { color: colors.secondaryForeground }]}>{item}</Text>
                </Pressable>
              )}
            />
          </View>
        )}

        {/* Input */}
        <View style={[styles.inputRow, { paddingBottom: insets.bottom + 8, paddingHorizontal: 16, paddingTop: 8, borderTopColor: colors.border, backgroundColor: colors.background }]}>
          <View style={[styles.inputWrap, { backgroundColor: colors.input, borderColor: colors.border, borderRadius: colors.radius }]}>
            <TextInput
              style={[styles.input, { color: colors.foreground }]}
              placeholder="Ask anything DevOps..."
              placeholderTextColor={colors.mutedForeground}
              value={input}
              onChangeText={setInput}
              multiline
              maxLength={500}
            />
          </View>
          <Pressable onPress={sendMessage} disabled={!input.trim() || isTyping} style={({ pressed }) => [styles.sendBtn, { backgroundColor: colors.primary, opacity: (!input.trim() || isTyping) ? 0.4 : pressed ? 0.8 : 1 }]}>
            <Feather name="send" size={16} color="#0D1117" />
          </Pressable>
        </View>
      </KeyboardAvoidingView>
    </View>
  );
}

const styles = StyleSheet.create({
  header: { flexDirection: 'row', alignItems: 'center', borderBottomWidth: 0 },
  backBtn: { width: 36, height: 36, justifyContent: 'center' },
  headerCenter: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 10, justifyContent: 'center' },
  aiAvatar: { width: 28, height: 28, borderRadius: 8, justifyContent: 'center', alignItems: 'center' },
  headerTitle: { fontSize: 15, fontWeight: '700' },
  headerSub: { fontSize: 11 },
  msgRow: { flexDirection: 'row', gap: 8, maxWidth: '90%' },
  userRow: { alignSelf: 'flex-end', flexDirection: 'row-reverse' },
  aiRow: { alignSelf: 'flex-start' },
  bubble: { borderRadius: 14, padding: 12, maxWidth: '100%' },
  userBubble: { borderBottomRightRadius: 4 },
  aiBubble: { borderWidth: 1, borderBottomLeftRadius: 4 },
  msgText: { fontSize: 14, lineHeight: 20 },
  suggestLabel: { fontSize: 12, paddingHorizontal: 16, marginBottom: 8 },
  suggestion: { paddingHorizontal: 12, paddingVertical: 7, borderRadius: 20, borderWidth: 1 },
  suggestionText: { fontSize: 12, fontWeight: '500' },
  inputRow: { flexDirection: 'row', gap: 10, alignItems: 'flex-end', borderTopWidth: 1 },
  inputWrap: { flex: 1, borderWidth: 1, paddingHorizontal: 14, paddingVertical: 10, minHeight: 44, maxHeight: 100 },
  input: { fontSize: 14 },
  sendBtn: { width: 44, height: 44, borderRadius: 12, justifyContent: 'center', alignItems: 'center' },
});
