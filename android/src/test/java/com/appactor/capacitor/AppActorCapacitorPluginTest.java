package com.appactor.capacitor;

import static org.junit.Assert.assertEquals;
import static org.junit.Assert.assertFalse;
import static org.junit.Assert.assertNotNull;
import static org.junit.Assert.assertNull;
import static org.junit.Assert.assertTrue;

import androidx.appcompat.app.AppCompatActivity;
import com.appactor.plugin.AppActorPlugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import java.util.Arrays;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.regex.Pattern;
import kotlin.coroutines.CoroutineContext;
import kotlinx.coroutines.Dispatchers;
import kotlinx.coroutines.JobKt;
import org.junit.Test;

public class AppActorCapacitorPluginTest {

    private static final List<String> REMOVED_COMMANDS = Arrays.asList(
        "set_integration_identifier",
        "update_attribution",
        "set_push_token",
        "collect_iab_tcf_consent",
        "collect_attribution_from_url",
        "collect_device_identifiers",
        "set_ad_consent",
        "enable_install_referrer"
    );

    private static final Pattern CODE_1003 = Pattern.compile("\"code\"\\s*:\\s*1003");

    @Test
    public void registersUnderTheJavaScriptName() {
        CapacitorPlugin plugin = AppActorCapacitorPlugin.class.getAnnotation(CapacitorPlugin.class);

        assertNotNull(plugin);
        assertEquals("AppActor", plugin.name());
    }

    @Test
    public void exposesExecuteAsAPromise() throws NoSuchMethodException {
        PluginMethod execute = AppActorCapacitorPlugin.class.getMethod("execute", PluginCall.class).getAnnotation(
            PluginMethod.class
        );

        assertNotNull(execute);
        assertEquals(PluginMethod.RETURN_PROMISE, execute.returnType());
    }

    @Test
    public void executeRejectsWhenMethodIsMissing() {
        RecordingPlugin plugin = new RecordingPlugin();
        StubPluginCall call = new StubPluginCall(null, "{}");

        plugin.execute(call);

        assertEquals("AppActor.execute needs a method name.", call.rejectedMessage);
        assertNull(plugin.lastResponse);
    }

    @Test
    public void executeRejectsAllRemovedCommandsWithCode1003ThroughNativeRouter() {
        RecordingPlugin plugin = new RecordingPlugin();
        List<String> registered = AppActorPlugin.INSTANCE.getRegisteredMethods();

        for (String method : REMOVED_COMMANDS) {
            assertFalse("Removed method must not be registered: " + method, registered.contains(method));
            plugin.lastResponse = null;
            StubPluginCall call = new StubPluginCall(method, "{}");

            plugin.execute(call);

            assertNull("Removed method must resolve with error envelope, not reject: " + method, call.rejectedMessage);
            assertNotNull("Expected JSON envelope for " + method, plugin.lastResponse);
            assertTrue(
                "Expected code 1003 for " + method + ", got: " + plugin.lastResponse,
                CODE_1003.matcher(plugin.lastResponse).find()
            );
            assertTrue(
                "Expected error envelope for " + method + ", got: " + plugin.lastResponse,
                plugin.lastResponse.contains("\"error\"")
            );
            assertFalse(
                "Unexpected success envelope for " + method + ", got: " + plugin.lastResponse,
                plugin.lastResponse.contains("\"success\"")
            );
        }
    }

    @Test
    public void executeResolvesGetSdkVersionFromNativeRouter() {
        RecordingPlugin plugin = new RecordingPlugin();
        StubPluginCall call = new StubPluginCall("get_sdk_version", "{}");

        plugin.execute(call);

        assertNull(call.rejectedMessage);
        assertNotNull(plugin.lastResponse);
        assertTrue("Expected success envelope, got: " + plugin.lastResponse, plugin.lastResponse.contains("\"success\""));
        assertFalse("Unexpected error envelope, got: " + plugin.lastResponse, plugin.lastResponse.contains("\"error\""));
    }

    private static final class RecordingPlugin extends AppActorCapacitorPlugin {

        String lastResponse;

        @Override
        public AppCompatActivity getActivity() {
            return null;
        }

        @Override
        void runOnMainThread(Runnable action) {
            action.run();
        }

        @Override
        CoroutineContext dispatchContext() {
            return Dispatchers.getUnconfined().plus(JobKt.Job(null));
        }

        @Override
        void respond(PluginCall call, String response) {
            this.lastResponse = response;
        }
    }

    private static final class StubPluginCall extends PluginCall {

        private final Map<String, String> values = new HashMap<>();
        String rejectedMessage;

        StubPluginCall(String method, String payload) {
            super(null, "AppActor", "test-callback", "execute", null);
            if (method != null) {
                values.put("method", method);
            }
            if (payload != null) {
                values.put("payload", payload);
            }
        }

        @Override
        public String getString(String name) {
            return values.get(name);
        }

        @Override
        public String getString(String name, String defaultValue) {
            String value = values.get(name);
            return value != null ? value : defaultValue;
        }

        @Override
        public void reject(String msg) {
            this.rejectedMessage = msg;
        }
    }
}
